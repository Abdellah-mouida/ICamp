import { NextResponse } from "next/server";
import { buildHeuristicCallResult } from "@/lib/ai/call-heuristics";
import { generateJson } from "@/lib/ai/client";
import { findGoldenCallResult } from "@/lib/ai/golden";
import { mergeCallResults } from "@/lib/ai/merge";
import {
  buildCallSystemPrompt,
  getOfficialBankContactUrl,
  wrapUntrustedUserData,
} from "@/lib/ai/prompts";
import { redactPII } from "@/lib/ai/redact";
import {
  CallAnalysisResultSchema,
  CallCheckRequestSchema,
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
  const limitResult = await rateLimiter.check(`ai:call:${ip}`, 20, 60_000);
  if (!limitResult.allowed) {
    return NextResponse.json(
      { error: "Too many call analysis requests. Please wait." },
      { status: 429, headers: rateLimitHeaders(limitResult) },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = CallCheckRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid call payload." },
      { status: 400 },
    );
  }

  const { transcript, scenarioId, locale } = parsed.data;
  const redacted = redactPII(transcript);

  const golden = findGoldenCallResult(scenarioId ?? transcript, locale);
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

  const heuristicResult = buildHeuristicCallResult(redacted.redactedText, locale);
  const officialUrl = getOfficialBankContactUrl();
  const systemInstruction = buildCallSystemPrompt(locale, officialUrl);
  const promptText = [
    `Heuristic baseline: score=${heuristicResult.riskScore}, level=${heuristicResult.riskLevel}`,
    wrapUntrustedUserData("call_transcript", redacted.redactedText),
  ].join("\n\n");

  const aiResponse = await generateJson({
    systemInstruction,
    contents: promptText,
    schema: CallAnalysisResultSchema,
  });

  const finalResult = mergeCallResults(
    heuristicResult,
    aiResponse.ok ? aiResponse.data : null,
    locale,
  );

  let callCheckId: string | undefined;
  if (isDatabaseConfigured()) {
    try {
      const userId = await getDemoUserSessionId();
      const created = await prisma.callCheck.create({
        data: {
          userId: userId ?? undefined,
          scenarioId: scenarioId ?? null,
          redactedTranscript: redacted.redactedText,
          score: finalResult.riskScore,
          level: finalResult.riskLevel,
          userAction: "ANALYZED",
        },
        select: { id: true },
      });
      callCheckId = created.id;
    } catch (err) {
      console.warn("[api/ai/call] Failed to persist CallCheck:", err);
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
      callCheckId,
    },
    { status: 200 },
  );
}
