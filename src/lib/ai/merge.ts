import { getOfficialBankContactUrl } from "@/lib/ai/prompts";
import type {
  AiLocale,
  AiRiskLevel,
  AnalysisResult,
  GuardResult,
  GuardVerdictType,
} from "@/lib/ai/schemas";

function scoreToRiskLevel(score: number): AiRiskLevel {
  if (score >= 70) return "dangerous";
  if (score >= 35) return "suspicious";
  return "safe";
}

function scoreToGuardVerdict(score: number): GuardVerdictType {
  if (score >= 65) return "red";
  if (score >= 30) return "amber";
  return "green";
}

/**
 * Combines deterministic heuristic pre-scoring with Gemini structured output.
 * Ensures critical heuristic signals act as a safety floor that AI cannot dangerously under-score.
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

  // Safety floor: if deterministic heuristics found high risk, prevent AI from under-scoring
  const floorScore =
    heuristic.riskScore >= 70
      ? Math.max(65, Math.round(heuristic.riskScore * 0.85))
      : heuristic.riskScore >= 35
        ? Math.max(35, Math.round(heuristic.riskScore * 0.8))
        : 0;

  const riskScore = Math.min(100, Math.max(ai.riskScore, floorScore));
  const riskLevel = scoreToRiskLevel(riskScore);

  // Merge redFlags without duplicate labels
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

  // Ensure STOP -> VERIFY -> REPORT phases are all represented in order
  const phases: Array<"STOP" | "VERIFY" | "REPORT"> = [
    "STOP",
    "VERIFY",
    "REPORT",
  ];
  const orderedReflex = phases.map((phase) => {
    const fromAi = ai.recommendedReflex.find((s) => s.phase === phase);
    if (fromAi) return fromAi;
    const fromHeuristic = heuristic.recommendedReflex.find(
      (s) => s.phase === phase,
    );
    return (
      fromHeuristic ?? {
        phase,
        action: heuristic.recommendedReflex[0]?.action ?? "Verify before acting.",
      }
    );
  });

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

export function mergeGuardResults(
  heuristic: GuardResult,
  ai: GuardResult | null,
): GuardResult {
  if (!ai) {
    return heuristic;
  }

  const riskScore = Math.min(
    100,
    Math.max(ai.riskScore, Math.round(heuristic.riskScore * 0.9)),
  );
  const verdict = scoreToGuardVerdict(riskScore);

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
