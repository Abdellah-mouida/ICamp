"use client";

import { AlertTriangle, Info, ShieldAlert } from "lucide-react";
import type { ReactElement } from "react";
import { cn } from "@/lib/utils";

interface ClueChipProps {
  label: string;
  explanation?: string;
  severity?: "high" | "medium" | "info";
  active?: boolean;
  className?: string;
}

export function ClueChip({
  label,
  explanation,
  severity = "medium",
  active = true,
  className,
}: ClueChipProps): ReactElement {
  const Icon =
    severity === "high"
      ? ShieldAlert
      : severity === "info"
        ? Info
        : AlertTriangle;

  const paletteClass =
    severity === "high"
      ? "border-dangerous/35 bg-dangerous-soft text-dangerous"
      : severity === "info"
        ? "border-[var(--keno-blue)]/35 bg-[var(--keno-blue-soft)] text-[var(--keno-blue)]"
        : "border-suspicious/40 bg-suspicious-soft text-text";

  return (
    <span
      title={explanation}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-all duration-300",
        active ? paletteClass : "border-border bg-surface text-muted opacity-60",
        className,
      )}
    >
      <Icon className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
