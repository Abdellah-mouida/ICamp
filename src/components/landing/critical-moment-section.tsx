"use client";

import { useReducedMotion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactElement, useEffect, useRef, useState } from "react";
import { Reveal } from "@/components/motion/reveal";
import { GlassCard } from "@/components/shared/glass-card";
import { KenoMark } from "@/components/shared/keno-mark";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface BeatEntry {
  label: string;
  title: string;
  detail: string;
}

export function CriticalMomentSection(): ReactElement {
  const t = useTranslations("criticalMoment");
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const [activeBeat, setActiveBeat] = useState<number>(2);

  const beats = t.raw("beats") as BeatEntry[];

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return;

    let ctx: { revert?: () => void } | undefined;
    let active = true;

    async function setupScrollTrigger(): Promise<void> {
      const gsapModule = await import("gsap");
      const scrollModule = await import("gsap/ScrollTrigger");
      if (!active || !sectionRef.current) return;

      const gsap = gsapModule.default;
      const { ScrollTrigger } = scrollModule;
      gsap.registerPlugin(ScrollTrigger);

      ctx = gsap.context(() => {
        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "top 68%",
          end: "bottom 40%",
          onUpdate: (self) => {
            const p = self.progress;
            if (p < 0.34) setActiveBeat(0);
            else if (p < 0.68) setActiveBeat(1);
            else setActiveBeat(2);
          },
        });
      }, sectionRef);
    }

    void setupScrollTrigger();
    return () => {
      active = false;
      ctx?.revert?.();
    };
  }, [prefersReducedMotion]);

  const currentBeat = beats[activeBeat] ?? beats[0];
  const isPauseRevealed = activeBeat >= 2;

  return (
    <section
      id="critical-moment"
      ref={sectionRef}
      className="relative overflow-hidden border-y border-border bg-surface/60 py-16 sm:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--keno-yellow)]/45 to-transparent"
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <Reveal className="max-w-2xl space-y-3">
            <Badge
              variant="outline"
              className="keno-glass border-border text-xs font-semibold text-muted"
            >
              {t("eyebrow")}
            </Badge>
            <h2 className="font-heading text-3xl font-bold tracking-tight text-text sm:text-4xl">
              {t("titleLead")}{" "}
              <span className="text-[var(--keno-yellow-ink)]">
                {t("titleAccent")}
              </span>
            </h2>
            <p className="text-base text-muted sm:text-lg">{t("subtitle")}</p>
          </Reveal>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setActiveBeat(0)}
            className="min-h-[44px] w-fit rounded-xl border-border bg-card text-xs font-semibold text-text"
          >
            <RotateCcw
              className="me-2 size-3.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            {t("replay")}
          </Button>
        </div>

        <div className="mt-10 grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            {beats.map((beat, idx) => {
              const selected = idx === activeBeat;
              return (
                <button
                  key={beat.label}
                  type="button"
                  onClick={() => setActiveBeat(idx)}
                  className={cn(
                    "w-full rounded-2xl border p-4 text-start transition-all duration-300",
                    selected
                      ? idx === 2
                        ? "border-[var(--keno-yellow)]/60 bg-card shadow-md"
                        : "border-brand/50 bg-card shadow-md"
                      : "border-border bg-bg/70 opacity-75 hover:opacity-100",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "text-xs font-bold uppercase tracking-wide",
                        idx === 2 ? "text-[var(--keno-yellow-ink)]" : "text-brand",
                      )}
                    >
                      {beat.label}
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-2.5 rounded-full transition-transform duration-300",
                        idx === 2 ? "scale-110 bg-[var(--keno-yellow)]" : "bg-brand/60",
                      )}
                    />
                  </div>
                  <p className="mt-1.5 font-heading text-base font-bold text-text">
                    {beat.title}
                  </p>
                  <p className="mt-1 text-sm text-muted">{beat.detail}</p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            <GlassCard
              className={cn(
                "relative overflow-hidden p-6 sm:p-8",
                isPauseRevealed
                  ? "border-[var(--keno-yellow)]/45"
                  : "border-brand/35",
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-muted">
                  <KenoMark size="xs" pulse={isPauseRevealed} />
                  <span>{currentBeat?.label}</span>
                </span>
                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-bold transition-colors duration-300",
                    isPauseRevealed
                      ? "bg-[var(--keno-yellow)] text-ink"
                      : "bg-dangerous-soft text-dangerous",
                  )}
                >
                  {isPauseRevealed ? "PAUSE" : "URGENT"}
                </span>
              </div>

              <div className="mt-6 rounded-2xl border border-border bg-bg/80 p-5">
                <div
                  className={cn(
                    "space-y-3 transition-opacity duration-300",
                    isPauseRevealed ? "opacity-45" : "opacity-100",
                  )}
                >
                  <p className="font-heading text-lg font-bold text-text">
                    {currentBeat?.title}
                  </p>
                  <p className="text-sm leading-relaxed text-muted">
                    {currentBeat?.detail}
                  </p>
                </div>

                {isPauseRevealed ? (
                  <div className="mt-5 flex items-start gap-4 rounded-2xl border border-[var(--keno-yellow)]/60 bg-card/95 p-5 shadow-lg">
                    <span
                      aria-hidden="true"
                      className="mt-1 inline-block size-4 shrink-0 rounded-full bg-[var(--keno-yellow)] shadow-[0_0_20px_rgba(255,210,31,0.7)]"
                    />
                    <div className="space-y-1.5">
                      <p className="font-heading text-lg font-extrabold text-text">
                        {t("pauseTitle")}
                      </p>
                      <p className="text-sm leading-relaxed text-muted">
                        {t("pauseBody")}
                      </p>
                    </div>
                  </div>
                ) : null}
              </div>
            </GlassCard>
          </div>
        </div>
      </div>
    </section>
  );
}
