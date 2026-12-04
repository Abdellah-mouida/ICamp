"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Eye, Lightbulb, ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactElement, useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function SolutionSection(): ReactElement {
  const t = useTranslations("solution");
  const tReflex = useTranslations("reflex");
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const steps = [
    {
      key: "spot",
      badge: t("steps.spot.badge"),
      title: t("steps.spot.title"),
      desc: t("steps.spot.desc"),
      visualLabel: t("steps.spot.visualLabel"),
      icon: Eye,
      accentClass: "bg-info-soft text-info border-info/30",
    },
    {
      key: "understand",
      badge: t("steps.understand.badge"),
      title: t("steps.understand.title"),
      desc: t("steps.understand.desc"),
      visualLabel: t("steps.understand.visualLabel"),
      icon: Lightbulb,
      accentClass: "bg-suspicious-soft text-text border-suspicious/40",
    },
    {
      key: "react",
      badge: t("steps.react.badge"),
      title: t("steps.react.title"),
      desc: t("steps.react.desc"),
      visualLabel: t("steps.react.visualLabel"),
      icon: ShieldCheck,
      accentClass: "bg-safe-soft text-safe border-safe/30",
    },
  ];

  useEffect(() => {
    if (!sectionRef.current) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          ScrollTrigger.create({
            trigger: sectionRef.current,
            start: "top 16%",
            end: "+=900",
            pin: true,
            scrub: 0.4,
            onUpdate: (self) => {
              const p = self.progress;
              if (p < 0.33) {
                setActiveIndex(0);
              } else if (p < 0.66) {
                setActiveIndex(1);
              } else {
                setActiveIndex(2);
              }
            },
          });
        }
      );
    }, sectionRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  const current = steps[activeIndex] ?? steps[0];
  const CurrentIcon = current.icon;

  return (
    <section
      id="solution"
      ref={sectionRef}
      className="border-y border-border bg-surface py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl space-y-4">
          <Badge
            variant="outline"
            className="border-border bg-card text-xs font-semibold text-muted"
          >
            {t("eyebrow")}
          </Badge>
          <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
            {t("title")}
          </h2>
          <p className="text-base text-muted sm:text-lg">{t("subtitle")}</p>
        </div>

        <div className="mt-12 grid items-start gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = index === activeIndex;
              return (
                <button
                  key={step.key}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  className={cn(
                    "w-full rounded-lg border p-5 text-start transition-all duration-300",
                    isActive
                      ? "border-brand-from/60 bg-card shadow-md"
                      : "border-border bg-bg/60 opacity-80 hover:opacity-100"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "inline-flex size-10 shrink-0 items-center justify-center rounded-md border",
                        step.accentClass
                      )}
                    >
                      <Icon
                        className="size-5"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </span>
                    <div>
                      <span className="text-xs font-semibold text-muted">
                        {step.badge}
                      </span>
                      <h3 className="font-heading text-lg font-semibold text-text">
                        {step.title}
                      </h3>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    {step.desc}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-6">
            <Card className="rounded-xl border-border bg-card shadow-lg">
              <CardContent className="space-y-6 p-6 sm:p-8">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold tracking-wide text-muted uppercase">
                    {current.visualLabel}
                  </span>
                  <span className="tabular-nums rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold text-text">
                    0{activeIndex + 1} / 03
                  </span>
                </div>

                <div className="flex items-center gap-4 rounded-lg border border-border bg-surface p-5">
                  <span
                    className={cn(
                      "inline-flex size-14 shrink-0 items-center justify-center rounded-lg border",
                      current.accentClass
                    )}
                  >
                    <CurrentIcon
                      className="size-7"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </span>
                  <div>
                    <p className="font-heading text-xl font-bold text-text">
                      {current.title}
                    </p>
                    <p className="mt-1 text-sm text-muted">{current.desc}</p>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-md border border-dangerous/30 bg-dangerous-soft p-3">
                    <p className="text-xs font-bold text-dangerous">
                      1. {tReflex("stop")}
                    </p>
                  </div>
                  <div className="rounded-md border border-suspicious/40 bg-suspicious-soft p-3">
                    <p className="text-xs font-bold text-text">
                      2. {tReflex("verify")}
                    </p>
                  </div>
                  <div className="rounded-md border border-safe/30 bg-safe-soft p-3">
                    <p className="text-xs font-bold text-safe">
                      3. {tReflex("report")}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
