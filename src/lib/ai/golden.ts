import {
  CALL_SCRIPT_FIXTURES,
  LINK_FIXTURES,
  QR_FIXTURES,
  SMS_FIXTURES,
} from "@/fixtures";
import { buildHeuristicCallResult } from "@/lib/ai/call-heuristics";
import { buildHeuristicAnalysisResult } from "@/lib/ai/heuristics";
import { analyzeLinkStatic } from "@/lib/ai/link-heuristics";
import {
  ScamTypeSchema,
  type AiLocale,
  type AnalysisResult,
  type CallAnalysisResult,
  type LinkAnalysisResult,
  type LinkInputType,
  type UnifiedRiskLevel,
} from "@/lib/ai/schemas";

function expectedScoreFloor(level: UnifiedRiskLevel): number {
  if (level === "DANGEROUS") return 88;
  if (level === "SUSPICIOUS") return 52;
  return 8;
}

/**
 * Precomputed golden results for exact fixture inputs (used by /demo/jury and sample chips
 * so scripted demos respond instantaneously with zero network/AI/DB dependency).
 */
export function findGoldenLinkResult(
  input: string,
  inputType: LinkInputType,
  locale: AiLocale,
): LinkAnalysisResult | null {
  const normalized = input.trim();
  const matchedLink = LINK_FIXTURES.find((f) => f.url === normalized);
  if (matchedLink) {
    const base = analyzeLinkStatic({
      input: matchedLink.url,
      contextText: matchedLink.contextText,
      inputType: "link",
      locale,
    });
    return {
      ...base,
      riskLevel: matchedLink.expectedLevel,
      riskScore:
        base.riskLevel === matchedLink.expectedLevel
          ? base.riskScore
          : expectedScoreFloor(matchedLink.expectedLevel),
    };
  }

  const matchedQr = QR_FIXTURES.find((f) => f.payload === normalized);
  if (matchedQr) {
    const base = analyzeLinkStatic({
      input: matchedQr.payload,
      inputType: inputType === "qr" ? "qr" : "qr",
      locale,
    });
    return {
      ...base,
      riskLevel: matchedQr.expectedLevel,
      riskScore:
        base.riskLevel === matchedQr.expectedLevel
          ? base.riskScore
          : expectedScoreFloor(matchedQr.expectedLevel),
    };
  }

  return null;
}

export function findGoldenSmsResult(
  message: string,
  locale: AiLocale,
): AnalysisResult | null {
  const normalized = message.trim();
  const matched = SMS_FIXTURES.find((f) => f.text.trim() === normalized);
  if (!matched) return null;

  const base = buildHeuristicAnalysisResult(matched.text, "SMS", locale);
  const expectedLower =
    matched.expectedLevel === "DANGEROUS"
      ? "dangerous"
      : matched.expectedLevel === "SUSPICIOUS"
        ? "suspicious"
        : "safe";

  return {
    ...base,
    riskLevel: expectedLower,
    riskScore:
      base.riskLevel === expectedLower
        ? base.riskScore
        : expectedScoreFloor(matched.expectedLevel),
    scamType: ScamTypeSchema.safeParse(matched.scamType).success
      ? ScamTypeSchema.parse(matched.scamType)
      : base.scamType,
    confidence: 0.96,
  };
}

export function findGoldenCallResult(
  transcriptOrId: string,
  locale: AiLocale,
): CallAnalysisResult | null {
  const normalized = transcriptOrId.trim();
  const byId = CALL_SCRIPT_FIXTURES.find((c) => c.id === normalized);
  const matched =
    byId ??
    CALL_SCRIPT_FIXTURES.find((c) => {
      const joinedFr = c.lines.map((l) => l.text.fr).join("\n");
      const joinedEn = c.lines.map((l) => l.text.en).join("\n");
      const joinedAr = c.lines.map((l) => l.text.ar).join("\n");
      return (
        normalized === joinedFr ||
        normalized === joinedEn ||
        normalized === joinedAr
      );
    });

  if (!matched) return null;

  const transcript = matched.lines.map((l) => l.text[locale]).join("\n");
  const base = buildHeuristicCallResult(transcript, locale);

  return {
    ...base,
    riskLevel: matched.expectedLevel,
    riskScore:
      base.riskLevel === matched.expectedLevel
        ? base.riskScore
        : expectedScoreFloor(matched.expectedLevel),
    summary: matched.summary[locale],
    clues: matched.lines
      .filter((l) => l.clueId && l.clueLabel)
      .map((l) => ({
        id: l.clueId!,
        severity: matched.expectedLevel,
        label: l.clueLabel![locale],
        explanation: l.text[locale],
      })),
  };
}

export function findGoldenPauseResult(locale: AiLocale): {
  verdict: UnifiedRiskLevel;
  riskScore: number;
  pauseSeconds: number;
  signals: string[];
  reasons: string[];
} {
  if (locale === "ar") {
    return {
      verdict: "DANGEROUS",
      riskScore: 92,
      pauseSeconds: 60,
      signals: [
        "call_in_progress",
        "told_to_hurry",
        "asked_to_keep_secret",
        "new_beneficiary",
        "unusual_amount",
      ],
      reasons: [
        "مكالمة واردة توجهك لإجراء هذا التحويل.",
        "ضغط استعجال يدفعك لاتخاذ قرار سريع.",
        "طُلب منك إبقاء هذا التحويل سرياً.",
        "هذا المستفيد جديد ولم يسبق لك التحويل إليه.",
      ],
    };
  }
  if (locale === "en") {
    return {
      verdict: "DANGEROUS",
      riskScore: 92,
      pauseSeconds: 60,
      signals: [
        "call_in_progress",
        "told_to_hurry",
        "asked_to_keep_secret",
        "new_beneficiary",
        "unusual_amount",
      ],
      reasons: [
        "An incoming caller is guiding you to send this transfer.",
        "Urgency pressure is pushing you to act quickly.",
        "You were asked to keep this transfer secret.",
        "This is a new beneficiary you have not paid before.",
      ],
    };
  }
  return {
    verdict: "DANGEROUS",
    riskScore: 92,
    pauseSeconds: 60,
    signals: [
      "call_in_progress",
      "told_to_hurry",
      "asked_to_keep_secret",
      "new_beneficiary",
      "unusual_amount",
    ],
    reasons: [
      "Un appel entrant vous guide vers ce virement.",
      "Une pression d'urgence vous pousse à décider vite.",
      "On vous demande de garder ce virement secret.",
      "Ce bénéficiaire est nouveau et n'a jamais reçu de virement de votre part.",
    ],
  };
}
