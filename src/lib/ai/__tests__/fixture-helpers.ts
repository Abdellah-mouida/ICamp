export { heuristicPreScore } from "@/lib/ai/heuristics";
import type { AiRiskLevel, UnifiedRiskLevel } from "@/lib/ai/schemas";

export function toUnifiedRiskLevelForTest(level: AiRiskLevel): UnifiedRiskLevel {
  if (level === "dangerous") return "DANGEROUS";
  if (level === "suspicious") return "SUSPICIOUS";
  return "SAFE";
}
