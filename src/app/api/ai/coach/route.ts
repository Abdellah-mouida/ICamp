import type { Content } from "@google/genai";
import { NextResponse } from "next/server";
import { streamText } from "@/lib/ai/client";
import { heuristicPreScore } from "@/lib/ai/heuristics";
import {
  buildCoachSystemPrompt,
  getOfficialBankContactUrl,
  wrapUntrustedUserData,
} from "@/lib/ai/prompts";
import { redactPII } from "@/lib/ai/redact";
import {
  type AiLocale,
  type CoachBehaviorFlags,
  type CoachMode,
  CoachRequestSchema,
  type UserProfileType,
} from "@/lib/ai/schemas";
import {
  getClientIp,
  rateLimiter,
  rateLimitHeaders,
} from "@/lib/rate-limit";

export const maxDuration = 30;

function buildCoachHeuristicFallback(
  lastUserText: string,
  locale: AiLocale,
  mode: CoachMode,
  officialUrl: string,
  profile?: UserProfileType,
  behaviorFlags?: CoachBehaviorFlags,
): string {
  if (mode === "scammer-roleplay") {
    if (locale === "fr") {
      return "Simulation locale (IA indisponible) : « Bonjour, service sécurité. Un virement suspect est en cours. Quel est votre code reçu par SMS ? » — Bon réflexe : ARRÊTEZ, la banque ne vous demandera jamais votre code confidentiel, VÉRIFIEZ via l'application officielle, SIGNALEZ dans Vigilance IA.";
    }
    if (locale === "ar") {
      return "وضع المحاكاة المحلي (الذكاء الاصطناعي غير متاح حالياً): « مرحباً، معك قسم الأمن. هناك تحويل مشبوه، ما هو الرمز الذي وصلك عبر SMS؟ » — تذكر: توقف، لن يطلب البنك منك رمزك السري أبداً، تحقق عبر التطبيق الرسمي، أبلغ في Vigilance IA.";
    }
    return "Local simulation fallback (AI unavailable): \"Hello, security desk here. A suspicious transfer is running—read me your SMS code.\" — Reflex: STOP, your bank will never ask for your confidential code, VERIFY in the official app, REPORT in Vigilance IA.";
  }

  const assessment = heuristicPreScore(lastUserText, "SMS");
  const isRisky = assessment.riskLevel !== "safe";
  const hasBehaviorAlerts =
    behaviorFlags &&
    Object.values(behaviorFlags).some((value) => Boolean(value));
  const seniorTone = profile === "SENIOR";

  if (locale === "fr") {
    if (isRisky || hasBehaviorAlerts) {
      return seniorTone
        ? `Restez calme, vous faites bien de vérifier. Des signaux de prudence apparaissent. 1) ARRÊTEZ tout de suite. 2) La banque ne vous demandera jamais votre code confidentiel. 3) VÉRIFIEZ avec votre application officielle ou ${officialUrl}, puis SIGNALEZ dans Vigilance IA.`
        : `Signaux détectés : prudence recommandée. Appliquez STOP → VÉRIFIER → SIGNALER : ne partagez aucun code OTP ou RIB, utilisez votre vérification double (Face ID + Empreinte appareil) si besoin, vérifiez via ${officialUrl} et signalez dans Vigilance IA.`;
    }
    return `Je vous accompagne pour vérifier toute situation avant d'agir. Règle d'or : 1) STOP si on vous presse, 2) VÉRIFIER par le canal officiel (${officialUrl}), 3) SIGNALER dans Vigilance IA. La banque ne vous demandera jamais votre code confidentiel.`;
  }
  if (locale === "ar") {
    if (isRisky || hasBehaviorAlerts) {
      return `تنبيه مهم: توجد مؤشرات تستوجب الحذر. طبّق قاعدة توقف ← تحقق ← أبلغ: لن يطلب البنك منك رمزك السري أبداً، تحقق عبر التطبيق الرسمي أو ${officialUrl}، ثم أبلغ داخل Vigilance IA.`;
    }
    return `أنا هنا لمساعدتك قبل التصرف. القاعدة الذهبية: 1) توقف عند أي استعجال، 2) تحقق عبر القناة الرسمية (${officialUrl})، 3) أبلغ في Vigilance IA.`;
  }
  if (isRisky || hasBehaviorAlerts) {
    return `Caution advised: warning indicators are active. Follow STOP → VERIFY → REPORT: your bank will never ask for your confidential code, verify through your official app or ${officialUrl}, and report inside Vigilance IA.`;
  }
  return `I am here to help you verify before acting. Golden reflex: 1) STOP if pressured, 2) VERIFY via official channels (${officialUrl}), and 3) REPORT in Vigilance IA.`;
}

function encodeSseEvent(payload: Record<string, unknown>): Uint8Array {
  return new TextEncoder().encode(`data: ${JSON.stringify(payload)}\n\n`);
}

export async function POST(request: Request): Promise<Response> {
  const ip = getClientIp(request.headers);
  const limitResult = await rateLimiter.check(`ai:coach:${ip}`, 25, 60_000);
  if (!limitResult.allowed) {
    return NextResponse.json(
      { error: "Too many coach requests. Please wait a moment." },
      { status: 429, headers: rateLimitHeaders(limitResult) },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = CoachRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid coach payload." },
      { status: 400 },
    );
  }

  const { mode, locale, profile, behaviorFlags, analysisSummary, messages } =
    parsed.data;
  const recentMessages = messages.slice(-12);
  const officialUrl = getOfficialBankContactUrl();
  const redactedSummary = analysisSummary
    ? redactPII(analysisSummary).redactedText
    : undefined;
  const systemInstruction = buildCoachSystemPrompt(
    locale,
    mode,
    officialUrl,
    profile,
    behaviorFlags,
    redactedSummary,
  );

  const redactedHistory: Content[] = recentMessages.map((msg) => {
    const { redactedText } = redactPII(msg.content);
    const text =
      msg.role === "user"
        ? wrapUntrustedUserData("user_turn", redactedText)
        : redactedText;
    return {
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text }],
    };
  });

  const lastUserMsg =
    [...recentMessages].reverse().find((m) => m.role === "user")?.content ?? "";
  const redactedLastUser = redactPII(lastUserMsg).redactedText;

  const streamResult = await streamText({
    systemInstruction,
    contents: redactedHistory,
  });

  const sseStream = new ReadableStream<Uint8Array>({
    async start(controller) {
      if (!streamResult.ok) {
        const fallbackText = buildCoachHeuristicFallback(
          redactedLastUser,
          locale,
          mode,
          officialUrl,
          profile,
          behaviorFlags,
        );
        controller.enqueue(encodeSseEvent({ type: "chunk", text: fallbackText }));
        controller.enqueue(
          encodeSseEvent({
            type: "done",
            source: "heuristics",
            fallback: true,
          }),
        );
        controller.close();
        return;
      }

      try {
        for await (const chunk of streamResult.stream) {
          controller.enqueue(encodeSseEvent({ type: "chunk", text: chunk }));
        }
        controller.enqueue(
          encodeSseEvent({
            type: "done",
            source: "ai",
            fallback: false,
          }),
        );
      } catch (err) {
        console.warn("[api/ai/coach] Stream interrupted mid-response:", err);
        controller.enqueue(
          encodeSseEvent({
            type: "error",
            error: "stream_interrupted",
          }),
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(sseStream, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
