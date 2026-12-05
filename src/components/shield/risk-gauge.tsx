"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactElement } from "react";
import { RiskBadge, type UnifiedRiskLevel } from "@/components/shield/risk-badge";

interface RiskGaugeProps {
  score: number;
  level: UnifiedRiskLevel;
  levelLabel: string;
  scoreLabel: string;
  subtitle?: string;
}

function getStrokeColor(level: UnifiedRiskLevel): string {
  switch (level) {
    case "SAFE":
    case "safe":
    case "green":
      return "var(--safe)";
    case "SUSPICIOUS":
    case "suspicious":
    case "amber":
      return "var(--suspicious)";
    case "DANGEROUS":
    case "dangerous":
    case "red":
      return "var(--dangerous)";
  }
}

export function RiskGauge({
  score,
  level,
  levelLabel,
  scoreLabel,
  subtitle,
}: RiskGaugeProps): ReactElement {
  const prefersReducedMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const radius = 54;
  const circumference = Math.PI * radius;
  const dashOffset = circumference * (1 - clamped / 100);

  return (
    <div className="flex flex-col items-center gap-4 rounded-lg border border-border bg-surface p-5 sm:flex-row sm:justify-between">
      <div className="relative flex flex-col items-center">
        <svg
          viewBox="0 0 140 84"
          className="h-24 w-40"
          role="img"
          aria-label={`${scoreLabel}: ${clamped}/100`}
        >
          <path
            d="M 16 70 A 54 54 0 0 1 124 70"
            fill="none"
            stroke="var(--border)"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <motion.path
            d="M 16 70 A 54 54 0 0 1 124 70"
            fill="none"
            stroke={getStrokeColor(level)}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={false}
            animate={{ strokeDashoffset: dashOffset }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
            }
          />
        </svg>
        <div className="-mt-7 text-center">
          <span className="font-heading text-3xl font-extrabold tabular-nums text-text">
            {clamped}
          </span>
          <span className="text-xs text-muted">/100</span>
        </div>
      </div>

      <div className="flex-1 space-y-2 text-center sm:text-start">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
          {scoreLabel}
        </p>
        <RiskBadge level={level} label={levelLabel} />
        {subtitle ? (
          <p className="font-heading text-base font-bold text-text">{subtitle}</p>
        ) : null}
      </div>
    </div>
  );
}
