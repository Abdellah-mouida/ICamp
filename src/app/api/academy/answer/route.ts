import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { ACADEMY_SCENARIOS } from "@/lib/academy/scenarios";
import { generateJson } from "@/lib/ai/client";
import { getOfficialBankContactUrl } from "@/lib/ai/prompts";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import {
  getClientIp,
  rateLimiter,
  rateLimitHeaders,
} from "@/lib/rate-limit";
import { getDemoUserSessionId } from "@/lib/session";

export const maxDuration = 15;

const AcademyAnswerSchema = z.object({
  scenarioId: z.string().trim().min(1).max(80),
  guessedIsScam: z.boolean(),
  locale: z.enum(["fr", "en", "ar"]).default("fr"),
});

const AcademyTipSchema = z.object({
  tip: z.string().trim().min(8).max(360),
});

export async function POST(request: Request): Promise<NextResponse> {
  const ip = getClientIp(request.headers);
  const limit = await rateLimiter.check(`academy:answer:${ip}`, 30, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many academy answers. Please wait." },
      { status: 429, headers: rateLimitHeaders(limit) },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = AcademyAnswerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid payload." },
      { status: 400 },
    );
  }

  const { scenarioId, guessedIsScam, locale } = parsed.data;
  const scenario = ACADEMY_SCENARIOS.find((s) => s.id === scenarioId);
  if (!scenario) {
    return NextResponse.json({ error: "Scenario not found." }, { status: 404 });
  }

  const correct = guessedIsScam === scenario.isScam;
  const storedSummary = `${scenario.correctReflex.stop[locale]} ${scenario.correctReflex.verify[locale]}`;
  const officialUrl = getOfficialBankContactUrl();

  const systemInstruction = [
    "You are Vigilance IA's calm, empathetic banking anti-scam educator.",
    "Never blame the user if they guessed wrong.",
    "Write ONE short, plain-language tip (max 2 sentences) explaining the key signal in this training scenario and reinforcing STOP -> VERIFY -> REPORT.",
    `Never invent phone numbers; only mention ${officialUrl} if referencing bank contact.`,
    `Respond in language code: ${locale}.`,
    'Output valid JSON: {"tip": "..."}',
  ].join("\n");

  const aiOutcome = await generateJson({
    systemInstruction,
    contents: [
      `Scenario title: ${scenario.title[locale]}`,
      `Channel: ${scenario.channel}`,
      `Actually a scam: ${scenario.isScam ? "yes" : "no"}`,
      `User answered correctly: ${correct ? "yes" : "no"}`,
      `Red flags: ${scenario.redFlags[locale].join("; ") || "None"}`,
    ].join("\n"),
    schema: AcademyTipSchema,
    timeoutMs: 3500,
  });

  const aiTip = aiOutcome.ok ? aiOutcome.data.tip : storedSummary;
  const fallback = !aiOutcome.ok;
  const source = aiOutcome.ok ? "ai" : "stored";

  const userId = await getDemoUserSessionId();
  let securityScore: number | undefined;

  if (isDatabaseConfigured()) {
    try {
      const outcome = await prisma.$transaction(async (tx) => {
        if (userId) {
          const priorCorrect = await tx.quizResult.findFirst({
            where: { userId, scenarioId, correct: true },
            select: { id: true },
          });
          const priorAny = await tx.quizResult.findFirst({
            where: { userId, scenarioId },
            select: { id: true },
          });

          await tx.quizResult.create({
            data: {
              userId,
              scenarioId,
              correct,
            },
          });

          const user = await tx.user.findUnique({
            where: { id: userId },
            select: { securityScore: true },
          });

          if (user) {
            let boost = 0;
            if (correct && !priorCorrect) {
              boost = 3;
            } else if (!priorAny) {
              boost = 1;
            }
            const nextScore = Math.min(100, user.securityScore + boost);
            if (boost > 0) {
              await tx.user.update({
                where: { id: userId },
                data: { securityScore: nextScore },
              });
            }
            return nextScore;
          }
        } else {
          await tx.quizResult.create({
            data: {
              scenarioId,
              correct,
            },
          });
        }
        return undefined;
      });

      securityScore = outcome;
      revalidatePath("/[locale]/dashboard", "page");
      revalidatePath("/[locale]/academy", "page");
    } catch (err) {
      console.error("[api/academy/answer] Failed to persist quiz result:", err);
    }
  }

  return NextResponse.json(
    {
      ok: true,
      correct,
      aiTip,
      source,
      fallback,
      securityScore,
    },
    { status: 200 },
  );
}
