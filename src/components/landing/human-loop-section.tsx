"use client";

import { ArrowRight, PauseCircle, Radio, UserCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { Fragment, type ReactElement } from "react";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { GlassCard } from "@/components/shared/glass-card";
import { Badge } from "@/components/ui/badge";

interface LoopStep {
  badge: string;
  title: string;
  desc: string;
}

export function HumanLoopSection(): ReactElement {
  const t = useTranslations("humanLoop");
  const steps = t.raw("steps") as LoopStep[];
  const icons = [Radio, PauseCircle, UserCheck];

  return (
    <section className="relative py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl space-y-3 text-center">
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

        <RevealGroup className="mt-10 grid items-stretch gap-4 lg:flex lg:items-center">
          {steps.map((step, idx) => {
            const Icon = icons[idx] ?? UserCheck;
            const isPause = idx === 1;
            return (
              <Fragment key={step.badge}>
                <RevealItem className="lg:flex-1">
                  <GlassCard
                    className={
                      isPause
                        ? "h-full border-[var(--keno-yellow)]/45 p-6"
                        : "h-full p-6"
                    }
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={
                          isPause
                            ? "text-xs font-bold text-[var(--keno-yellow-ink)]"
                            : "text-xs font-bold text-brand"
                        }
                      >
                        {step.badge}
                      </span>
                      <span
                        className={
                          isPause
                            ? "inline-flex size-10 items-center justify-center rounded-xl bg-[var(--keno-yellow-soft)] text-[var(--keno-yellow-ink)]"
                            : "inline-flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand"
                        }
                      >
                        <Icon
                          className="size-5"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                    <h3 className="mt-4 font-heading text-lg font-bold text-text">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      {step.desc}
                    </p>
                  </GlassCard>
                </RevealItem>
                {idx < steps.length - 1 && (
                  <ArrowRight
                    className="mx-auto hidden size-5 shrink-0 text-[var(--keno-yellow)] lg:block rtl:rotate-180"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                )}
              </Fragment>
            );
          })}
        </RevealGroup>
      </div>
    </section>
  );
}
