import type { ReactElement } from "react";
import { cn } from "@/lib/utils";

interface ICampWordmarkProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function ICampWordmark({
  size = "md",
  className,
}: ICampWordmarkProps): ReactElement {
  const sizeStyles = {
    sm: "px-2.5 py-1 text-[11px]",
    md: "px-3 py-1.5 text-xs",
    lg: "px-4 py-2 text-sm",
  }[size];

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-surface font-heading font-bold tracking-tight text-text shadow-xs",
        sizeStyles,
        className,
      )}
    >
      <span className="text-muted font-semibold">Innovation Camp</span>
      <span aria-hidden="true" className="text-muted/60">
        ·
      </span>
      <span className="text-primary">iCamp</span>
    </span>
  );
}
