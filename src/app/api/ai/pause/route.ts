import { NextResponse } from "next/server";
import { generateJson } from "@/lib/ai/client";
import {
  evaluatePauseHeuristics,
  extractPauseSignals,
} from "@/lib/ai/heuristics";
import { mergeGuardResults } from "@/lib/ai/merge";
import {
  buildPauseSystemPrompt,
  getOfficialBankContactUrl,
  wrapUntrustedUserData,
} from "@/lib/ai/prompts";
import { redactPII } from "@/lib/ai/redact";
import { GuardResultSchema, PauseRequestSchema } from "@/lib/ai/schemas";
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
  const limitResult = await rateLimiter.check(`ai:pause:${ip}`, 20, 60_000);
  if (!limitResult.allowed) {
    return NextResponse.json(
      { error: "Too many pause checks. Please wait a moment." },
      { status: 429, headers: rateLimitHeaders(limitResult) },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = PauseRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid Keno Pause input." },
      { status: 400 },
    );
  }

  const input = parsed.data;
  const redactedName = redactPII(input.beneficiaryName).redactedText;
  const redactedNote = input.note ? redactPII(input.note).redactedText : "";

  const sanitizedInput = {
    ...input,
    beneficiaryName: redactedName,
    note: redactedNote,
  };

  const heuristicResult = evaluatePauseHeuristics(sanitizedInput);
  const signals = extractPauseSignals(sanitizedInput);

  const officialUrl = getOfficialBankContactUrl();
  const systemInstruction = buildPauseSystemPrompt(input.locale, officialUrl);
  const promptText = [
    `Amount (MAD): ${input.amount}`,
    `New beneficiary: ${input.isNewBeneficiary || input.context.newBeneficiary}`,
    `Signals: ${signals.join(", ") || "none"}`,
    `Heuristic baseline: verdict=${heuristicResult.verdict}, riskScore=${heuristicResult.riskScore}`,
    wrapUntrustedUserData(
      "transfer_metadata",
      `Beneficiary: ${redactedName}\nNote: ${redactedNote || "(none)"}`,
    ),
  ].join("\n");

  const aiResponse = await generateJson({
    systemInstruction,
    contents: promptText,
    schema: GuardResultSchema,
  });

  const finalResult = mergeGuardResults(
    heuristicResult,
    aiResponse.ok ? aiResponse.data : null,
  );

  const pauseSeconds =
    finalResult.verdict === "DANGEROUS"
      ? Math.max(60, finalResult.coolingOffSeconds)
      : finalResult.verdict === "SUSPICIOUS"
        ? Math.max(12, finalResult.coolingOffSeconds)
        : 0;

  let checkId: string | undefined;
  if (isDatabaseConfigured()) {
    try {
      const userId = await getDemoUserSessionId();
      if (userId) {
        const created = await prisma.pauseCheck.create({
          data: {
            userId,
            amount: input.amount,
            beneficiaryId: input.beneficiaryId ?? undefined,
            context: {
              ...input.context,
              isNewBeneficiary: input.isNewBeneficiary,
              verdict: finalResult.verdict,
              riskScore: finalResult.riskScore,
            },
            level: finalResult.verdict,
            score: finalResult.riskScore,
            signals,
            pauseSeconds,
            userDecision: input.userDecision ?? "VERIFIED_FIRST",
            decisionAfterMs: input.decisionAfterMs ?? undefined,
          },
          select: { id: true },
        });
        checkId = created.id;
      }
    } catch (err) {
      console.warn("[api/ai/pause] Failed to persist PauseCheck:", err);
    }
  }

  return NextResponse.json(
    {
      ...finalResult,
      coolingOffSeconds: pauseSeconds,
      pauseSeconds,
      signals,
      source: aiResponse.meta.source,
      fallback: aiResponse.meta.source !== "ai",
      checkId,
    },
    { status: 200 },
  );
}
