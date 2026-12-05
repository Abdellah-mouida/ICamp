"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import type { ReactElement } from "react";
import { cn } from "@/lib/utils";

export interface TimelineStep {
  id: string;
  badge?: string;
  title: string;
  description: string;
  icon: LucideIcon;
  tone?: "brand" | "teal" | "safe" | "neutral";
}

interface StepTimelineProps {
  steps: TimelineStep[];
  activeStep?: number;
  className?: string;
}

const TONE_MAP = {
  brand: "border-brand/30 bg-brand-soft text-brand",
  teal: "border-brand-teal/30 bg-brand-teal-soft text-brand-teal",
  safe: "border-safe/30 bg-safe-soft text-safe",
  neutral: "border-border bg-surface text-text",
} as const;

export function StepTimeline({
  steps,
  activeStep,
  className,
}: StepTimelineProps): ReactElement {
  const prefersReducedMotion = useReducedMotion();

  return (
    <ol
      className={cn(
        "grid gap-5 md:grid-cols-3",
        className,
      )}
    >
      {steps.map((step, idx) => {
        const Icon = step.icon;
        const isActive = activeStep === idx;
        const tone = TONE_MAP[step.tone ?? "teal"];

        return (
          <motion.li
            key={step.id}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.45, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }
            }
            className={cn(
              "relative rounded-lg border bg-card p-6 shadow-sm transition-shadow duration-300",
              isActive
                ? "border-brand-teal shadow-md ring-2 ring-brand-teal/20"
                : "border-border",
            )}
          >
            <div className="flex items-center justify-between gap-3">
              <span
                className={cn(
                  "flex size-11 items-center justify-center rounded-md border",
                  tone,
                )}
              >
                <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="font-heading text-xs font-bold uppercase tracking-wider text-muted tabular-nums">
                {step.badge ?? `0${idx + 1}`}
              </span>
            </div>
            <h3 className="mt-4 font-heading text-lg font-bold text-text">
              {step.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {step.description}
            </p>
          </motion.li>
        );
      })}
    </ol>
  );
}
