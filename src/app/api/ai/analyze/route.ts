import { NextResponse } from "next/server";
import {
  generateJson,
  generateJsonWithImage,
} from "@/lib/ai/client";
import { findGoldenSmsResult } from "@/lib/ai/golden";
import {
  buildHeuristicAnalysisResult,
  heuristicPreScore,
} from "@/lib/ai/heuristics";
import { mergeAnalysisResults } from "@/lib/ai/merge";
import {
  buildAnalyzeSystemPrompt,
  getOfficialBankContactUrl,
  wrapUntrustedUserData,
} from "@/lib/ai/prompts";
import { redactPII } from "@/lib/ai/redact";
import {
  AnalysisResultSchema,
  AnalyzeRequestSchema,
  type AnalyzeRequest,
} from "@/lib/ai/schemas";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import {
  getClientIp,
  rateLimiter,
  rateLimitHeaders,
} from "@/lib/rate-limit";
import { getDemoUserSessionId } from "@/lib/session";

export const maxDuration = 30;

const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const ALLOWED_IMAGE_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);

async function parseAnalyzePayload(
  request: Request,
): Promise<{ ok: true; data: AnalyzeRequest } | { ok: false; error: string }> {
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("multipart/form-data")) {
    const formData = await request.formData();
    const message = String(formData.get("message") ?? "");
    const channel = String(formData.get("channel") ?? "SMS");
    const locale = String(formData.get("locale") ?? "fr");
    const file = formData.get("image");

    let imagePayload: AnalyzeRequest["image"];
    if (file instanceof File && file.size > 0) {
      if (!ALLOWED_IMAGE_MIME.has(file.type)) {
        return {
          ok: false,
          error: "Unsupported image type. Use JPEG, PNG, or WebP.",
        };
      }
      if (file.size > MAX_IMAGE_BYTES) {
        return {
          ok: false,
          error: "Image exceeds 3 MB limit.",
        };
      }
      const buffer = Buffer.from(await file.arrayBuffer());
      imagePayload = {
        mimeType: file.type as "image/jpeg" | "image/png" | "image/webp",
        base64Data: buffer.toString("base64"),
      };
    }

    const parsed = AnalyzeRequestSchema.safeParse({
      message,
      channel,
      locale,
      image: imagePayload,
    });
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid request payload.",
      };
    }
    return { ok: true, data: parsed.data };
  }

  let jsonBody: unknown;
  try {
    jsonBody = await request.json();
  } catch {
    return { ok: false, error: "Invalid JSON body." };
  }

  const parsed = AnalyzeRequestSchema.safeParse(jsonBody);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid request payload.",
    };
  }
  return { ok: true, data: parsed.data };
}

export async function POST(request: Request): Promise<NextResponse> {
  const ip = getClientIp(request.headers);
  const limitResult = await rateLimiter.check(`ai:analyze:${ip}`, 20, 60_000);
  if (!limitResult.allowed) {
    return NextResponse.json(
      { error: "Too many analysis requests. Please wait a moment." },
      { status: 429, headers: rateLimitHeaders(limitResult) },
    );
  }

  const parsed = await parseAnalyzePayload(request);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const { message, channel, locale, image } = parsed.data;
  const { redactedText, maskedItems } = redactPII(message);
  const assessment = heuristicPreScore(redactedText, channel);

  // Instant deterministic golden fixture match (no AI/DB wait for sample fixtures)
  if (!image) {
    const golden = findGoldenSmsResult(message, locale);
    if (golden) {
      return NextResponse.json(
        {
          ...golden,
          source: "fixture",
          fallback: false,
          golden: true,
          redactedInput: redactedText,
          maskedItems,
          matchedSignals: assessment.signals.map((s) => s.id),
          matchedPhrases: Array.from(
            new Set(assessment.signals.flatMap((s) => s.matches)),
          ),
        },
        { status: 200 },
      );
    }
  }

  const heuristicResult = buildHeuristicAnalysisResult(
    redactedText,
    channel,
    locale,
  );

  const officialUrl = getOfficialBankContactUrl();
  const systemInstruction = buildAnalyzeSystemPrompt(locale, officialUrl);
  const promptText = [
    `Channel: ${channel}`,
    `Deterministic pre-score hints: score=${assessment.riskScore}, signals=${assessment.signals.map((s) => s.id).join(",") || "none"}`,
    wrapUntrustedUserData(
      "suspicious_message",
      redactedText || "[Image screenshot only]",
    ),
  ].join("\n\n");

  const aiResponse = image
    ? await generateJsonWithImage({
        systemInstruction,
        textPrompt: promptText,
        image,
        schema: AnalysisResultSchema,
      })
    : await generateJson({
        systemInstruction,
        contents: promptText,
        schema: AnalysisResultSchema,
      });

  const finalResult = mergeAnalysisResults(
    heuristicResult,
    aiResponse.ok ? aiResponse.data : null,
    locale,
  );

  let analysisId: string | undefined;
  if (isDatabaseConfigured()) {
    try {
      const userId = await getDemoUserSessionId();
      const riskLevelEnum =
        finalResult.riskLevel === "dangerous"
          ? "DANGEROUS"
          : finalResult.riskLevel === "suspicious"
            ? "SUSPICIOUS"
            : "SAFE";
      const created = await prisma.scamAnalysis.create({
        data: {
          userId: userId ?? undefined,
          channel,
          redactedInput: redactedText || "[screenshot]",
          riskScore: finalResult.riskScore,
          riskLevel: riskLevelEnum,
          scamType: finalResult.scamType,
          resultJson: finalResult,
        },
        select: { id: true },
      });
      analysisId = created.id;
    } catch (err) {
      console.warn("[api/ai/analyze] Failed to persist ScamAnalysis:", err);
    }
  }

  return NextResponse.json(
    {
      ...finalResult,
      source: aiResponse.meta.source,
      fallback: aiResponse.meta.source !== "ai",
      golden: false,
      redactedInput: redactedText,
      maskedItems,
      matchedSignals: assessment.signals.map((s) => s.id),
      matchedPhrases: Array.from(
        new Set(assessment.signals.flatMap((s) => s.matches)),
      ),
      analysisId,
    },
    { status: 200 },
  );
}
