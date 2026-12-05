"use client";

import { motion, useReducedMotion } from "framer-motion";
import { AlertTriangle, ShieldAlert, ShieldCheck } from "lucide-react";
import type { ReactElement } from "react";
import { cn } from "@/lib/utils";

export type TrafficLightState = "SAFE" | "SUSPICIOUS" | "DANGEROUS";

export function normalizeTrafficState(
  level:
    | TrafficLightState
    | "safe"
    | "suspicious"
    | "dangerous"
    | "green"
    | "amber"
    | "red",
): TrafficLightState {
  switch (level) {
    case "SAFE":
    case "safe":
    case "green":
      return "SAFE";
    case "SUSPICIOUS":
    case "suspicious":
    case "amber":
      return "SUSPICIOUS";
    case "DANGEROUS":
    case "dangerous":
    case "red":
      return "DANGEROUS";
  }
}

interface TrafficLightProps {
  state:
    | TrafficLightState
    | "safe"
    | "suspicious"
    | "dangerous"
    | "green"
    | "amber"
    | "red";
  labels: {
    safe: string;
    suspicious: string;
    dangerous: string;
  };
  orientation?: "horizontal" | "vertical";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const ITEMS: Array<{
  key: TrafficLightState;
  labelKey: "safe" | "suspicious" | "dangerous";
  icon: typeof ShieldCheck;
  activeBg: string;
  activeRing: string;
  activeText: string;
  dotColor: string;
}> = [
  {
    key: "SAFE",
    labelKey: "safe",
    icon: ShieldCheck,
    activeBg: "bg-safe-soft border-safe/40",
    activeRing: "shadow-[0_0_0_4px_var(--safe-soft)]",
    activeText: "text-safe",
    dotColor: "bg-safe",
  },
  {
    key: "SUSPICIOUS",
    labelKey: "suspicious",
    icon: AlertTriangle,
    activeBg: "bg-suspicious-soft border-suspicious/40",
    activeRing: "shadow-[0_0_0_4px_var(--suspicious-soft)]",
    activeText: "text-suspicious",
    dotColor: "bg-suspicious",
  },
  {
    key: "DANGEROUS",
    labelKey: "dangerous",
    icon: ShieldAlert,
    activeBg: "bg-dangerous-soft border-dangerous/40",
    activeRing: "shadow-[0_0_0_4px_var(--dangerous-soft)]",
    activeText: "text-dangerous",
    dotColor: "bg-dangerous",
  },
];

export function TrafficLight({
  state,
  labels,
  orientation = "horizontal",
  size = "md",
  className,
}: TrafficLightProps): ReactElement {
  const prefersReducedMotion = useReducedMotion();
  const active = normalizeTrafficState(state);

  const dotSize =
    size === "sm" ? "size-3" : size === "lg" ? "size-5" : "size-4";
  const padSize =
    size === "sm"
      ? "px-2.5 py-1.5 text-xs"
      : size === "lg"
        ? "px-4 py-2.5 text-sm"
        : "px-3 py-2 text-xs";

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "inline-flex gap-2 rounded-xl border border-border bg-surface p-2 shadow-sm",
        orientation === "vertical" ? "flex-col" : "flex-row flex-wrap items-center",
        className,
      )}
    >
      {ITEMS.map((item) => {
        const isActive = active === item.key;
        const Icon = item.icon;
        return (
          <motion.div
            key={item.key}
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    scale: isActive ? 1.02 : 0.98,
                    opacity: isActive ? 1 : 0.45,
                  }
            }
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg border transition-colors duration-300",
              padSize,
              isActive
                ? `${item.activeBg} ${item.activeRing} font-bold ${item.activeText}`
                : "border-transparent bg-transparent font-medium text-muted opacity-50",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "shrink-0 rounded-full",
                dotSize,
                isActive ? item.dotColor : "bg-muted/35",
              )}
            />
            <Icon className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>{labels[item.labelKey]}</span>
          </motion.div>
        );
      })}
    </div>
  );
}
