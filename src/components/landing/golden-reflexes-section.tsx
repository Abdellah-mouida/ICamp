"use client";

import { Building2, LockKeyhole, SearchCheck, ShieldAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { GlassCard } from "@/components/shared/glass-card";
import { Badge } from "@/components/ui/badge";

export function GoldenReflexesSection(): ReactElement {
  const t = useTranslations("goldenReflexes");

  const cards = [
    { key: "origin", icon: SearchCheck },
    { key: "protect", icon: LockKeyhole },
    { key: "official", icon: Building2 },
  ] as const;

  return (
    <section className="border-y border-border bg-surface/65 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl space-y-3">
          <Badge
            variant="outline"
            className="keno-glass border-border text-xs font-semibold text-muted"
          >
            {t("eyebrow")}
          </Badge>
          <h2 className="font-heading text-3xl font-bold tracking-tight text-text sm:text-4xl">
            {t("titleLead")}{" "}
            <span className="text-brand">{t("titleAccent")}</span>
          </h2>
        </Reveal>

        <RevealGroup className="mt-10 grid gap-6 md:grid-cols-3">
          {cards.map((item) => {
            const Icon = item.icon;
            return (
              <RevealItem key={item.key}>
                <GlassCard className="h-full p-6">
                  <span className="inline-flex size-11 items-center justify-center rounded-xl border border-safe/30 bg-safe-soft text-safe">
                    <Icon
                      className="size-5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </span>
                  <h3 className="mt-4 font-heading text-lg font-bold text-text">
                    {t(`cards.${item.key}.title`)}
                  </h3>
                  <p className="mt-2 text-base leading-relaxed text-muted">
                    {t(`cards.${item.key}.desc`)}
                  </p>
                </GlassCard>
              </RevealItem>
            );
          })}
        </RevealGroup>

        <Reveal className="mt-8">
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dangerous/40 bg-dangerous-soft px-6 py-5 text-center sm:flex-row">
            <ShieldAlert
              className="size-6 shrink-0 text-dangerous"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <p className="font-heading text-base font-bold text-dangerous sm:text-lg">
              {t("banner")}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
