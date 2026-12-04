export type MockRiskLevel = "safe" | "suspicious" | "dangerous";

export type MockScamType =
  | "otp_theft"
  | "phishing_link"
  | "urgent_transfer"
  | "impersonation"
  | "legitimate";

export type MockRedFlagKey =
  | "urgency"
  | "otpRequest"
  | "suspiciousLink"
  | "impersonation"
  | "unusualPayment";

export interface MockAnalysisResult {
  riskScore: number;
  riskLevel: MockRiskLevel;
  scamType: MockScamType;
  redFlags: MockRedFlagKey[];
  isMock: true;
}

const RULES: Array<{
  flag: MockRedFlagKey;
  weight: number;
  pattern: RegExp;
}> = [
  {
    flag: "otpRequest",
    weight: 42,
    pattern:
      /\b(otp|code\s*(sms|secret|pin|confirmation|vérification)?|pin|cvv|mot\s*de\s*passe|رمز|كود)\b/i,
  },
  {
    flag: "suspiciousLink",
    weight: 34,
    pattern:
      /(https?:\/\/[^\s]+|bit\.ly|tinyurl|verify-|secure-|attijari-[a-z0-9-]+|wafa-[a-z0-9-]+|\.(xyz|top|click|info)\b)/i,
  },
  {
    flag: "urgency",
    weight: 26,
    pattern:
      /\b(urgent|immédiat|immédiatement|bloqué|suspendu|dernière\s*chance|24h|now|blocked|suspended|immediately|عاجل|فوراً|موقوف|محظور)\b/i,
  },
  {
    flag: "impersonation",
    weight: 22,
    pattern:
      /\b(conseiller|service\s*fraude|banque|livraison|colis|douane|dgi|advisor|fraud\s*team|support|مستشار|البنك|بريد)\b/i,
  },
  {
    flag: "unusualPayment",
    weight: 28,
    pattern:
      /\b(virement|rib|iban|crypto|gain|loterie|remboursement|transfer|refund|whatsapp|nouveau\s*numéro|تحويل|ربح|رقم\s*جديد)\b/i,
  },
];

/**
 * MOCK IMPLEMENTATION (Phase 2)
 * Swap this call for POST /api/ai/analyze (PII redaction + heuristics + Gemini via src/lib/ai/client.ts)
 * once the AI pipeline phase is implemented.
 */
export function analyzeMock(input: string): MockAnalysisResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return {
      riskScore: 8,
      riskLevel: "safe",
      scamType: "legitimate",
      redFlags: [],
      isMock: true,
    };
  }

  const matchedFlags: MockRedFlagKey[] = [];
  let score = 6;

  for (const rule of RULES) {
    if (rule.pattern.test(trimmed)) {
      matchedFlags.push(rule.flag);
      score += rule.weight;
    }
  }

  const riskScore = Math.min(98, score);

  let riskLevel: MockRiskLevel = "safe";
  if (riskScore >= 70) {
    riskLevel = "dangerous";
  } else if (riskScore >= 35) {
    riskLevel = "suspicious";
  }

  let scamType: MockScamType = "legitimate";
  if (matchedFlags.includes("otpRequest")) {
    scamType = "otp_theft";
  } else if (matchedFlags.includes("suspiciousLink")) {
    scamType = "phishing_link";
  } else if (matchedFlags.includes("unusualPayment")) {
    scamType = "urgent_transfer";
  } else if (matchedFlags.includes("impersonation")) {
    scamType = "impersonation";
  }

  return {
    riskScore,
    riskLevel,
    scamType,
    redFlags: matchedFlags,
    isMock: true,
  };
}
