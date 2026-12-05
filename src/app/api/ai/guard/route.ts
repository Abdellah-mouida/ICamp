import { NextResponse } from "next/server";
import { generateJson } from "@/lib/ai/client";
import { evaluateGuardHeuristics } from "@/lib/ai/heuristics";
import { mergeGuardResults } from "@/lib/ai/merge";
import {
  buildGuardSystemPrompt,
  getOfficialBankContactUrl,
  wrapUntrustedUserData,
} from "@/lib/ai/prompts";
import { redactPII } from "@/lib/ai/redact";
import { GuardRequestSchema, GuardResultSchema } from "@/lib/ai/schemas";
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
  const limitResult = await rateLimiter.check(`ai:guard:${ip}`, 20, 60_000);
  if (!limitResult.allowed) {
    return NextResponse.json(
      { error: "Too many guard checks. Please wait a moment." },
      { status: 429, headers: rateLimitHeaders(limitResult) },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = GuardRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid transfer guard input." },
      { status: 400 },
    );
  }

  const input = parsed.data;
  const redactedName = redactPII(input.beneficiaryName).redactedText;
  const redactedNote = input.note ? redactPII(input.note).redactedText : "";

  const heuristicResult = evaluateGuardHeuristics({
    ...input,
    beneficiaryName: redactedName,
    note: redactedNote,
  });

  const officialUrl = getOfficialBankContactUrl();
  const systemInstruction = buildGuardSystemPrompt(input.locale, officialUrl);
  const promptText = [
    `Amount (MAD): ${input.amount}`,
    `New beneficiary: ${input.isNewBeneficiary || input.context.newBeneficiary}`,
    `Context flags: someoneCalledMe=${input.context.someoneCalledMe}, toldToHurry=${input.context.toldToHurry}, askedToKeepSecret=${input.context.askedToKeepSecret}, askedForCode=${input.context.askedForCode}`,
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

  let checkId: string | undefined;
  if (isDatabaseConfigured()) {
    try {
      const userId = await getDemoUserSessionId();
      if (userId) {
        const pauseSeconds =
          finalResult.verdict === "DANGEROUS"
            ? 60
            : finalResult.verdict === "SUSPICIOUS"
              ? 12
              : 0;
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
            signals: finalResult.reasons ?? [],
            pauseSeconds,
            userDecision: input.userDecision ?? "VERIFIED_FIRST",
          },
          select: { id: true },
        });
        checkId = created.id;
      }
    } catch (err) {
      console.warn("[api/ai/guard] Failed to persist PauseCheck:", err);
    }
  }

  return NextResponse.json(
    {
      ...finalResult,
      source: aiResponse.meta.source,
      fallback: aiResponse.meta.source !== "ai",
      checkId,
    },
    { status: 200 },
  );
}
