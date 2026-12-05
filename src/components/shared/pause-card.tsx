"use client";

import { ExternalLink, Flag, PauseCircle, ShieldX, Timer } from "lucide-react";
import type { ReactElement } from "react";
import { useEffect, useState } from "react";
import { KenoMark } from "@/components/shared/keno-mark";
import {
  ReflexPanel,
  type ReflexPanelStep,
} from "@/components/shield/reflex-panel";
import { RiskBadge } from "@/components/shield/risk-badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface PauseCardProps {
  riskLevel: "SAFE" | "SUSPICIOUS" | "DANGEROUS";
  riskLabel: string;
  title: string;
  summary: string;
  countdownSeconds?: number;
  clues?: string[];
  reflexSteps?: ReflexPanelStep[];
  officialContactUrl?: string;
  labels?: {
    pauseTag: string;
    countdownHint: string;
    cancel: string;
    verifyOfficial: string;
    report: string;
    continueAction: string;
  };
  onCancel?: () => void;
  onReport?: () => void;
  onContinue?: () => void;
  modal?: boolean;
  className?: string;
}

/**
 * Signature Keno Pause card: human-in-the-loop reflection pause.
 * On DANGEROUS (Rouge), "Continue" stays disabled until the countdown finishes.
 */
export function PauseCard({
  riskLevel,
  riskLabel,
  title,
  summary,
  countdownSeconds = 0,
  clues = [],
  reflexSteps,
  officialContactUrl,
  labels,
  onCancel,
  onReport,
  onContinue,
  modal = false,
  className,
}: PauseCardProps): ReactElement {
  const [secondsLeft, setSecondsLeft] = useState<number>(countdownSeconds);

  useEffect(() => {
    const resetTimer = window.setTimeout(() => {
      setSecondsLeft(countdownSeconds);
    }, 0);
    return () => window.clearTimeout(resetTimer);
  }, [countdownSeconds]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  const isLocked = riskLevel === "DANGEROUS" && secondsLeft > 0;

  const copy = labels ?? {
    pauseTag: "Keno Pause",
    countdownHint: "Prenez un instant pour vérifier avant de décider",
    cancel: "J'annule",
    verifyOfficial: "Vérifier par le canal officiel",
    report: "Signaler",
    continueAction: "Je continue",
  };

  return (
    <div
      role={modal ? "alertdialog" : "region"}
      aria-label={title}
      className={cn(
        "keno-glass relative overflow-hidden rounded-3xl border p-5 shadow-lg sm:p-6",
        riskLevel === "DANGEROUS"
          ? "border-dangerous/45"
          : riskLevel === "SUSPICIOUS"
            ? "border-suspicious/45"
            : "border-safe/40",
        className,
      )}
    >
      {/* Pause dot beacon header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2.5">
          <KenoMark size="sm" pulse />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--keno-yellow)]/45 bg-[var(--keno-yellow-soft)] px-3 py-1 text-xs font-bold text-text">
            <PauseCircle
              className="size-3.5 text-[var(--keno-yellow-ink)]"
              strokeWidth={2}
              aria-hidden="true"
            />
            <span>{copy.pauseTag}</span>
          </span>
        </div>

        <RiskBadge level={riskLevel} label={riskLabel} />
      </div>

      <div className="mt-4 space-y-2">
        <h3 className="font-heading text-xl font-extrabold tracking-tight text-text sm:text-2xl">
          {title}
        </h3>
        <p className="text-sm leading-relaxed text-muted sm:text-base">{summary}</p>
      </div>

      {clues.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {clues.map((clue) => (
            <span
              key={clue}
              className="rounded-full border border-border bg-surface/80 px-3 py-1 text-xs font-semibold text-text"
            >
              {clue}
            </span>
          ))}
        </div>
      ) : null}

      {countdownSeconds > 0 ? (
        <div
          className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-[var(--keno-yellow)]/35 bg-[var(--keno-yellow-soft)] px-4 py-2.5 text-xs font-semibold text-text"
          aria-live="polite"
        >
          <span className="inline-flex items-center gap-2">
            <Timer className="size-4 shrink-0 text-[var(--keno-yellow-ink)]" strokeWidth={1.75} aria-hidden="true" />
            <span>{copy.countdownHint}</span>
          </span>
          <span className="tabular-nums rounded-full bg-surface px-2.5 py-0.5 font-mono text-xs font-bold text-text">
            {secondsLeft}s
          </span>
        </div>
      ) : null}

      <div className="mt-5">
        <ReflexPanel
          steps={reflexSteps}
          officialContactUrl={officialContactUrl}
          showMandatoryNotices
        />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        {onCancel ? (
          <Button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] rounded-xl bg-safe px-4 font-semibold text-white hover:brightness-105"
          >
            <ShieldX className="me-2 size-4" strokeWidth={1.75} aria-hidden="true" />
            {copy.cancel}
          </Button>
        ) : null}

        {officialContactUrl ? (
          <a
            href={officialContactUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-surface px-4 text-sm font-semibold text-text transition-colors hover:bg-card"
          >
            <span>{copy.verifyOfficial}</span>
            <ExternalLink className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
          </a>
        ) : null}

        {onReport ? (
          <Button
            type="button"
            variant="outline"
            onClick={onReport}
            className="min-h-[44px] rounded-xl border-dangerous/40 bg-dangerous-soft px-4 font-semibold text-dangerous hover:bg-dangerous/20"
          >
            <Flag className="me-2 size-4" strokeWidth={1.75} aria-hidden="true" />
            {copy.report}
          </Button>
        ) : null}

        {onContinue ? (
          <Button
            type="button"
            variant="ghost"
            disabled={isLocked}
            onClick={onContinue}
            className="ms-auto min-h-[44px] rounded-xl border border-border px-4 text-sm font-semibold text-muted hover:text-text disabled:opacity-45"
          >
            {isLocked ? `${copy.continueAction} (${secondsLeft}s)` : copy.continueAction}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
