import { getOfficialBankContactUrl } from "@/lib/ai/prompts";
import type {
  AiLocale,
  AiRiskLevel,
  AnalysisResult,
  CallAnalysisResult,
  GuardResult,
  GuardVerdictType,
  LinkAiOutput,
  LinkAnalysisResult,
  UnifiedRiskLevel,
} from "@/lib/ai/schemas";

function scoreToRiskLevel(score: number): AiRiskLevel {
  if (score >= 70) return "dangerous";
  if (score >= 30) return "suspicious";
  return "safe";
}

function scoreToUnifiedLevel(score: number): UnifiedRiskLevel {
  if (score >= 70) return "DANGEROUS";
  if (score >= 30) return "SUSPICIOUS";
  return "SAFE";
}

function orderedReflexSteps(
  fromAi: Array<{ phase: "STOP" | "VERIFY" | "REPORT"; action: string }>,
  fromHeuristic: Array<{ phase: "STOP" | "VERIFY" | "REPORT"; action: string }>,
) {
  const phases: Array<"STOP" | "VERIFY" | "REPORT"> = [
    "STOP",
    "VERIFY",
    "REPORT",
  ];
  return phases.map((phase) => {
    const aiStep = fromAi.find((s) => s.phase === phase);
    if (aiStep) return aiStep;
    const hStep = fromHeuristic.find((s) => s.phase === phase);
    return hStep ?? { phase, action: "Verify before acting." };
  });
}

/**
 * Combines deterministic heuristic pre-scoring with Gemini structured output.
 * Safety rule: AI may escalate risk, NEVER downgrade a heuristic RED (dangerous).
 */
export function mergeAnalysisResults(
  heuristic: AnalysisResult,
  ai: AnalysisResult | null,
  locale: AiLocale,
): AnalysisResult {
  if (!ai) {
    return heuristic;
  }

  const officialUrl = getOfficialBankContactUrl();

  const floorScore =
    heuristic.riskLevel === "dangerous" || heuristic.riskScore >= 70
      ? Math.max(70, heuristic.riskScore)
      : heuristic.riskLevel === "suspicious" || heuristic.riskScore >= 30
        ? Math.max(30, heuristic.riskScore)
        : 0;

  const riskScore = Math.min(100, Math.max(ai.riskScore, floorScore));
  const riskLevel = scoreToRiskLevel(riskScore);

  const seenLabels = new Set(ai.redFlags.map((f) => f.label.toLowerCase()));
  const mergedFlags = [...ai.redFlags];
  for (const hFlag of heuristic.redFlags) {
    if (
      mergedFlags.length < 8 &&
      !seenLabels.has(hFlag.label.toLowerCase())
    ) {
      mergedFlags.push(hFlag);
      seenLabels.add(hFlag.label.toLowerCase());
    }
  }

  const orderedReflex = orderedReflexSteps(
    ai.recommendedReflex,
    heuristic.recommendedReflex,
  );

  const safeReportTo = ai.reportTo.includes("http")
    ? ai.reportTo
    : `${ai.reportTo} (${officialUrl})`.slice(0, 300);

  return {
    ...ai,
    riskScore,
    riskLevel,
    scamType:
      ai.scamType === "legitimate" && riskScore >= 65
        ? heuristic.scamType
        : ai.scamType,
    redFlags: mergedFlags,
    recommendedReflex: orderedReflex,
    reportTo: safeReportTo,
    language: locale,
  };
}

/**
 * Combines static URL/QR heuristics with Gemini structured output.
 * Safety rule: AI may escalate risk, NEVER downgrade a heuristic DANGEROUS verdict.
 */
export function mergeLinkResults(
  heuristic: LinkAnalysisResult,
  ai: LinkAiOutput | null,
  locale: AiLocale,
): LinkAnalysisResult {
  if (!ai) {
    return heuristic;
  }

  const floorScore =
    heuristic.riskLevel === "DANGEROUS"
      ? Math.max(70, heuristic.riskScore)
      : heuristic.riskLevel === "SUSPICIOUS"
        ? Math.max(30, heuristic.riskScore)
        : 0;

  const riskScore = Math.min(100, Math.max(ai.riskScore, floorScore));
  const riskLevel = scoreToUnifiedLevel(riskScore);

  const seenClues = new Set(ai.clues.map((c) => c.label.toLowerCase()));
  const mergedClues = [...ai.clues];
  for (const hClue of heuristic.clues) {
    if (
      mergedClues.length < 8 &&
      !seenClues.has(hClue.label.toLowerCase())
    ) {
      mergedClues.push(hClue);
      seenClues.add(hClue.label.toLowerCase());
    }
  }

  return {
    ...heuristic,
    riskScore,
    riskLevel,
    summary:
      riskLevel === "DANGEROUS" && ai.riskLevel === "SAFE"
        ? heuristic.summary
        : ai.summary,
    clues: mergedClues,
    recommendedReflex: orderedReflexSteps(
      ai.recommendedReflex,
      heuristic.recommendedReflex,
    ),
    doNot: ai.doNot.length > 0 ? ai.doNot : heuristic.doNot,
    language: locale,
  };
}

export function mergeCallResults(
  heuristic: CallAnalysisResult,
  ai: CallAnalysisResult | null,
  locale: AiLocale,
): CallAnalysisResult {
  if (!ai) {
    return heuristic;
  }

  const floorScore =
    heuristic.riskLevel === "DANGEROUS"
      ? Math.max(70, heuristic.riskScore)
      : heuristic.riskLevel === "SUSPICIOUS"
        ? Math.max(30, heuristic.riskScore)
        : 0;

  const riskScore = Math.min(100, Math.max(ai.riskScore, floorScore));
  const riskLevel = scoreToUnifiedLevel(riskScore);

  const seenClues = new Set(ai.clues.map((c) => c.label.toLowerCase()));
  const mergedClues = [...ai.clues];
  for (const hClue of heuristic.clues) {
    if (
      mergedClues.length < 8 &&
      !seenClues.has(hClue.label.toLowerCase())
    ) {
      mergedClues.push(hClue);
      seenClues.add(hClue.label.toLowerCase());
    }
  }

  return {
    ...ai,
    riskScore,
    riskLevel,
    scamType:
      ai.scamType === "legitimate" && riskScore >= 70
        ? heuristic.scamType
        : ai.scamType,
    clues: mergedClues,
    recommendedReflex: orderedReflexSteps(
      ai.recommendedReflex,
      heuristic.recommendedReflex,
    ),
    doNot: ai.doNot.length > 0 ? ai.doNot : heuristic.doNot,
    reportTo: ai.reportTo.includes("http")
      ? ai.reportTo
      : heuristic.reportTo,
    simulationOnly: true,
    language: locale,
  };
}

export function mergeGuardResults(
  heuristic: GuardResult,
  ai: GuardResult | null,
): GuardResult {
  if (!ai) {
    return heuristic;
  }

  const floorScore =
    heuristic.verdict === "DANGEROUS"
      ? Math.max(70, heuristic.riskScore)
      : heuristic.verdict === "SUSPICIOUS"
        ? Math.max(30, heuristic.riskScore)
        : 0;

  const riskScore = Math.min(100, Math.max(ai.riskScore, floorScore));
  const verdict: GuardVerdictType = scoreToUnifiedLevel(riskScore);

  const seenReasons = new Set(ai.reasons.map((r) => r.toLowerCase()));
  const reasons = [...ai.reasons];
  for (const hReason of heuristic.reasons) {
    if (reasons.length < 8 && !seenReasons.has(hReason.toLowerCase())) {
      reasons.push(hReason);
      seenReasons.add(hReason.toLowerCase());
    }
  }

  const coolingOffSeconds = Math.max(
    ai.coolingOffSeconds,
    heuristic.coolingOffSeconds,
  );

  return {
    verdict,
    riskScore,
    reasons,
    reflexSteps:
      ai.reflexSteps.length >= 3 ? ai.reflexSteps : heuristic.reflexSteps,
    coolingOffSeconds,
  };
}
