"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Lock,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactElement, useEffect, useState } from "react";
import { AnimatedShield } from "@/components/motion/animated-shield";
import { GradientMesh } from "@/components/motion/gradient-mesh";
import { Magnetic } from "@/components/motion/magnetic";
import { TypingText } from "@/components/motion/typing-text";
import { SponsorLogos } from "@/components/shared/sponsor-logos";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function HeroSection(): ReactElement {
  const tHero = useTranslations("hero");
  const tBrand = useTranslations("brand");
  const prefersReducedMotion = useReducedMotion();
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const interval = window.setInterval(() => {
      setCycle((prev) => prev + 1);
    }, 6500);
    return () => window.clearInterval(interval);
  }, [prefersReducedMotion]);

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-border py-16 sm:py-24 lg:py-28"
    >
      <GradientMesh />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="space-y-6 lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge
              variant="outline"
              className="border-border bg-surface/80 px-3 py-1 text-xs font-medium text-muted"
            >
              {tHero("eyebrow")}
            </Badge>
            <Badge
              variant="outline"
              className="border-info/30 bg-info-soft px-3 py-1 text-xs font-semibold text-text"
            >
              <ShieldCheck
                className="me-1.5 size-3.5 text-info"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              {tBrand("demoBadge")}
            </Badge>
          </div>

          <h1 className="font-heading text-4xl leading-[1.08] font-extrabold tracking-tight text-text sm:text-5xl lg:text-[3.5rem]">
            {tHero("headline")}
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            {tHero("subheadline")}
          </p>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
            <Magnetic>
              <Button
                asChild
                size="lg"
                className="brand-gradient min-h-[48px] w-full rounded-md px-6 text-base font-semibold text-white shadow-brand transition-transform hover:brightness-105 sm:w-auto"
              >
                <a href="#demo">
                  {tHero("primaryCta")}
                  <ArrowRight
                    className="ms-2 size-4 rtl:rotate-180"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </a>
              </Button>
            </Magnetic>

            <Button
              asChild
              variant="outline"
              size="lg"
              className="min-h-[48px] w-full rounded-md border-border bg-surface px-6 text-base font-semibold text-text hover:bg-card sm:w-auto"
            >
              <a href="#solution">{tHero("secondaryCta")}</a>
            </Button>
          </div>

          <div className="grid gap-3 pt-4 sm:grid-cols-2">
            <div className="glass-surface flex items-center gap-3 rounded-lg p-3.5 shadow-sm">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-safe-soft text-safe">
                <ShieldCheck
                  className="size-5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </span>
              <div>
                <p className="text-xs font-medium text-muted">
                  {tHero("floatingCardOneTitle")}
                </p>
                <p className="text-sm font-semibold text-text">
                  {tHero("floatingCardOneValue")}
                </p>
              </div>
            </div>

            <div className="glass-surface flex items-center gap-3 rounded-lg p-3.5 shadow-sm">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-info-soft text-info">
                <Lock className="size-5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-medium text-muted">
                  {tHero("floatingCardTwoTitle")}
                </p>
                <p className="text-sm font-semibold text-text">
                  {tHero("floatingCardTwoValue")}
                </p>
              </div>
            </div>
          </div>
          <div className="pt-2">
            <SponsorLogos size="sm" priority />
          </div>
        </div>

        <div className="relative flex flex-col items-center gap-6 lg:col-span-6">
          <div className="flex w-full max-w-lg flex-col items-center gap-5 rounded-xl border border-border bg-card/90 p-6 shadow-lg">
            <div className="flex w-full items-center justify-between gap-2">
              <span className="text-xs font-semibold tracking-wide text-muted uppercase">
                {tHero("mockTitle")}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-dangerous/30 bg-dangerous-soft px-3 py-1 text-xs font-semibold text-dangerous">
                <ShieldAlert
                  className="size-3.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                {tHero("mockRiskLabel")} · 92/100
              </span>
            </div>

            <AnimatedShield className="my-1" />

            <div className="w-full space-y-3 rounded-lg border border-border bg-surface p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-muted">
                <AlertTriangle
                  className="size-4 text-suspicious"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>{tHero("mockChannel")}</span>
              </div>

              <p className="min-h-[3.5rem] text-sm leading-relaxed text-text">
                <TypingText key={cycle} text={tHero("mockMessage")} speedMs={14} />
              </p>

              <div className="space-y-1.5 pt-1">
                <div className="h-2 w-full overflow-hidden rounded-full bg-border">
                  <motion.div
                    key={`bar-${cycle}`}
                    className="h-full rounded-full bg-dangerous"
                    initial={prefersReducedMotion ? false : { width: "12%" }}
                    animate={{ width: "92%" }}
                    transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <span className="inline-flex items-center gap-1 rounded-full bg-dangerous-soft px-2.5 py-1 text-xs font-medium text-dangerous">
                  {tHero("mockFlags.urgency")}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-dangerous-soft px-2.5 py-1 text-xs font-medium text-dangerous">
                  {tHero("mockFlags.otp")}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-suspicious-soft px-2.5 py-1 text-xs font-medium text-text">
                  {tHero("mockFlags.link")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
