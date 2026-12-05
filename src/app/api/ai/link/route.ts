import { NextResponse } from "next/server";
import { generateJson } from "@/lib/ai/client";
import { findGoldenLinkResult } from "@/lib/ai/golden";
import { analyzeLinkStatic } from "@/lib/ai/link-heuristics";
import { mergeLinkResults } from "@/lib/ai/merge";
import {
  buildLinkSystemPrompt,
  getOfficialBankContactUrl,
  wrapUntrustedUserData,
} from "@/lib/ai/prompts";
import { redactPII } from "@/lib/ai/redact";
import {
  LinkAiOutputSchema,
  LinkCheckRequestSchema,
} from "@/lib/ai/schemas";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import {
  getClientIp,
  rateLimiter,
  rateLimitHeaders,
} from "@/lib/rate-limit";
import { getDemoUserSessionId } from "@/lib/session";

export const maxDuration = 30;

export async function POST(request: Request): Promise<NextResponse> {
  const ip = getClientIp(request.headers);
  const limitResult = await rateLimiter.check(`ai:link:${ip}`, 25, 60_000);
  if (!limitResult.allowed) {
    return NextResponse.json(
      { error: "Too many link check requests. Please wait a moment." },
      { status: 429, headers: rateLimitHeaders(limitResult) },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = LinkCheckRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid link payload." },
      { status: 400 },
    );
  }

  const { input, contextText, inputType, locale } = parsed.data;
  const redacted = redactPII(input);
  const redactedContext = contextText ? redactPII(contextText).redactedText : undefined;

  // Instant deterministic golden result for exact fixture inputs (zero network/AI/DB wait)
  const golden = findGoldenLinkResult(input, inputType, locale);
  if (golden) {
    return NextResponse.json(
      {
        ...golden,
        source: "fixture",
        fallback: false,
        golden: true,
        redactedInput: redacted.redactedText,
        maskedItems: redacted.maskedItems,
      },
      { status: 200 },
    );
  }

  // Strictly STATIC inspection — never fetch or open submitted URLs
  const heuristicResult = analyzeLinkStatic({
    input: redacted.redactedText,
    contextText: redactedContext,
    inputType,
    locale,
  });

  const officialUrl = getOfficialBankContactUrl();
  const systemInstruction = buildLinkSystemPrompt(locale, officialUrl);
  const promptText = [
    `Input type: ${inputType}`,
    `Normalized domain: ${heuristicResult.normalizedDomain ?? "none"}`,
    `QR payload type: ${heuristicResult.qrPayloadType ?? "none"}`,
    `Static heuristic baseline: score=${heuristicResult.riskScore}, level=${heuristicResult.riskLevel}, clues=${heuristicResult.clues.map((c) => c.id).join(",") || "none"}`,
    wrapUntrustedUserData("submitted_link_or_qr", redacted.redactedText),
    redactedContext
      ? wrapUntrustedUserData("accompanying_text", redactedContext)
      : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  const aiResponse = await generateJson({
    systemInstruction,
    contents: promptText,
    schema: LinkAiOutputSchema,
  });

  const finalResult = mergeLinkResults(
    heuristicResult,
    aiResponse.ok ? aiResponse.data : null,
    locale,
  );

  let linkCheckId: string | undefined;
  if (isDatabaseConfigured()) {
    try {
      const userId = await getDemoUserSessionId();
      const created = await prisma.linkCheck.create({
        data: {
          userId: userId ?? undefined,
          inputType: finalResult.inputType,
          normalizedDomain: finalResult.normalizedDomain ?? "unknown",
          rawInputRedacted: redacted.redactedText,
          score: finalResult.riskScore,
          level: finalResult.riskLevel,
          signals: {
            clues: finalResult.clues,
            qrPayloadType: finalResult.qrPayloadType,
            source: aiResponse.meta.source,
          },
        },
        select: { id: true },
      });
      linkCheckId = created.id;
    } catch (err) {
      console.warn("[api/ai/link] Failed to persist LinkCheck:", err);
    }
  }

  return NextResponse.json(
    {
      ...finalResult,
      source: aiResponse.meta.source,
      fallback: aiResponse.meta.source !== "ai",
      golden: false,
      redactedInput: redacted.redactedText,
      maskedItems: redacted.maskedItems,
      linkCheckId,
    },
    { status: 200 },
  );
}
