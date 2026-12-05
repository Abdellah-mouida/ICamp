"use client";

import { AlertTriangle, ShieldAlert, ShieldCheck } from "lucide-react";
import type { ReactElement } from "react";
import { cn } from "@/lib/utils";

export type UnifiedRiskLevel =
  | "SAFE"
  | "SUSPICIOUS"
  | "DANGEROUS"
  | "safe"
  | "suspicious"
  | "dangerous"
  | "green"
  | "amber"
  | "red";

interface RiskBadgeProps {
  level: UnifiedRiskLevel;
  label: string;
  className?: string;
}

const LEVEL_STYLES = {
  SAFE: {
    icon: ShieldCheck,
    className: "border-safe/35 bg-safe-soft text-safe",
  },
  safe: {
    icon: ShieldCheck,
    className: "border-safe/35 bg-safe-soft text-safe",
  },
  green: {
    icon: ShieldCheck,
    className: "border-safe/35 bg-safe-soft text-safe",
  },
  SUSPICIOUS: {
    icon: AlertTriangle,
    className: "border-suspicious/40 bg-suspicious-soft text-suspicious",
  },
  suspicious: {
    icon: AlertTriangle,
    className: "border-suspicious/40 bg-suspicious-soft text-suspicious",
  },
  amber: {
    icon: AlertTriangle,
    className: "border-suspicious/40 bg-suspicious-soft text-suspicious",
  },
  DANGEROUS: {
    icon: ShieldAlert,
    className: "border-dangerous/35 bg-dangerous-soft text-dangerous",
  },
  dangerous: {
    icon: ShieldAlert,
    className: "border-dangerous/35 bg-dangerous-soft text-dangerous",
  },
  red: {
    icon: ShieldAlert,
    className: "border-dangerous/35 bg-dangerous-soft text-dangerous",
  },
} as const;

export function RiskBadge({
  level,
  label,
  className,
}: RiskBadgeProps): ReactElement {
  const config = LEVEL_STYLES[level];
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold",
        config.className,
        className,
      )}
    >
      <Icon className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
