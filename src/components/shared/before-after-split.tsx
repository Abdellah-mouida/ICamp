"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import type { ReactElement } from "react";
import { cn } from "@/lib/utils";

interface SplitSide {
  badge: string;
  title: string;
  points: string[];
  outcome: string;
}

interface BeforeAfterSplitProps {
  before: SplitSide;
  after: SplitSide;
  className?: string;
}

export function BeforeAfterSplit({
  before,
  after,
  className,
}: BeforeAfterSplitProps): ReactElement {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className={cn("grid gap-6 md:grid-cols-2", className)}>
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-lg border border-dangerous/30 bg-card p-6 shadow-sm"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-dangerous/30 bg-dangerous-soft px-3 py-1 text-xs font-bold text-dangerous">
          <ShieldAlert className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>{before.badge}</span>
        </div>
        <h3 className="mt-4 font-heading text-xl font-bold text-text">
          {before.title}
        </h3>
        <ul className="mt-4 space-y-2.5 text-sm text-muted">
          {before.points.map((point) => (
            <li key={point} className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className="mt-2 size-1.5 shrink-0 rounded-full bg-dangerous"
              />
              <span>{point}</span>
            </li>
          ))}
        </ul>
        <div className="mt-5 rounded-md border border-dangerous/25 bg-dangerous-soft px-3.5 py-2.5 text-xs font-semibold text-dangerous">
          {before.outcome}
        </div>
      </motion.div>

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
        whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { duration: 0.5, delay: 0.22, ease: [0.22, 1, 0.36, 1] }
        }
        className="rounded-lg border border-safe/35 bg-card p-6 shadow-md"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-safe/35 bg-safe-soft px-3 py-1 text-xs font-bold text-safe">
          <ShieldCheck className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>{after.badge}</span>
        </div>
        <h3 className="mt-4 font-heading text-xl font-bold text-text">
          {after.title}
        </h3>
        <ul className="mt-4 space-y-2.5 text-sm text-text/90">
          {after.points.map((point) => (
            <li key={point} className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className="mt-2 size-1.5 shrink-0 rounded-full bg-safe"
              />
              <span>{point}</span>
            </li>
          ))}
        </ul>
        <div className="mt-5 rounded-md border border-[var(--keno-blue)]/30 bg-[var(--keno-blue-soft)] px-3.5 py-2.5 text-xs font-semibold text-[var(--keno-blue)]">
          {after.outcome}
        </div>
      </motion.div>
    </div>
  );
}
