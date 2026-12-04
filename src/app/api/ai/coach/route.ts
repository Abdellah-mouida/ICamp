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
import { type AiLocale, type CoachMode, CoachRequestSchema } from "@/lib/ai/schemas";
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
): string {
  if (mode === "scammer-roleplay") {
    if (locale === "fr") {
      return "Mode simulation locale (IA indisponible) : « Bonjour, service fraude. Un virement suspect est en cours. Quel est le code reçu par SMS ? » — Rappel du bon réflexe : ARRÊTEZ, ne donnez jamais de code, VÉRIFIEZ via l'application officielle, SIGNALEZ dans Wafa Shield.";
    }
    if (locale === "ar") {
      return "وضع المحاكاة المحلي (الذكاء الاصطناعي غير متاح حالياً): « مرحباً، معك قسم الاحتيال. هناك تحويل مشبوه، ما هو الرمز الذي وصلك عبر SMS؟ » — تذكر: توقف، لا تعطِ أي رمز، تحقق عبر التطبيق الرسمي، أبلغ في Wafa Shield.";
    }
    return "Local simulation fallback (AI unavailable): \"Hello, bank fraud desk here. A suspicious transfer is running—read me your SMS code.\" — Remember the reflex: STOP, never share codes, VERIFY in the official app, REPORT in Wafa Shield.";
  }

  const assessment = heuristicPreScore(lastUserText, "SMS");
  const isRisky = assessment.riskLevel !== "safe";

  if (locale === "fr") {
    return isRisky
      ? `Attention : votre message contient des signaux fréquents d'arnaque (${assessment.signals.map((s) => s.id).join(", ")}). Appliquez le réflexe STOP → VÉRIFIER → SIGNALER : ne partagez aucun code OTP ou RIB, vérifiez directement via votre application officielle ou ${officialUrl}, puis signalez l'incident dans Wafa Shield.`
      : `Je reste à vos côtés pour vérifier tout message ou appel suspect. En cas de doute : 1) ARRÊTEZ avant d'agir, 2) VÉRIFIEZ via le canal officiel (${officialUrl}), 3) SIGNALEZ dans Wafa Shield.`;
  }
  if (locale === "ar") {
    return isRisky
      ? `تنبيه: رسالتك تحتوي على مؤشرات احتيال شائعة (${assessment.signals.map((s) => s.id).join(", ")}). طبّق قاعدة توقف ← تحقق ← أبلغ: لا تشارك أي رمز OTP، تحقق عبر التطبيق الرسمي أو ${officialUrl}، ثم أبلغ داخل Wafa Shield.`
      : `أنا هنا لمساعدتك في فحص أي رسالة أو مكالمة مشبوهة. عند الشك: 1) توقف، 2) تحقق عبر القناة الرسمية (${officialUrl})، 3) أبلغ داخل Wafa Shield.`;
  }
  return isRisky
    ? `Heads up: your message contains common scam indicators (${assessment.signals.map((s) => s.id).join(", ")}). Follow STOP → VERIFY → REPORT: never share an OTP or card code, verify via your official app or ${officialUrl}, and report it in Wafa Shield.`
    : `I am here to help you stay safe. Whenever something feels urgent or unusual: 1) STOP before acting, 2) VERIFY through official channels (${officialUrl}), and 3) REPORT in Wafa Shield.`;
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

  const { mode, locale, messages } = parsed.data;
  const recentMessages = messages.slice(-12);
  const officialUrl = getOfficialBankContactUrl();
  const systemInstruction = buildCoachSystemPrompt(locale, mode, officialUrl);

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
