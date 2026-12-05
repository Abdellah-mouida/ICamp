"use client";

import { Clock3, HeartHandshake, ShieldAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { SpotlightCard } from "@/components/shared/glass-card";
import { Badge } from "@/components/ui/badge";

export function ProblemSection(): ReactElement {
  const t = useTranslations("problem");

  const cards = [
    {
      key: "urgency",
      icon: Clock3,
      tone: "border-suspicious/35 bg-suspicious-soft text-suspicious",
      spotlight: "yellow",
    },
    {
      key: "fear",
      icon: ShieldAlert,
      tone: "border-dangerous/35 bg-dangerous-soft text-dangerous",
      spotlight: "blue",
    },
    {
      key: "trust",
      icon: HeartHandshake,
      tone: "border-brand/35 bg-brand-soft text-brand",
      spotlight: "blue",
    },
  ] as const;

  return (
    <section id="problem" className="relative py-16 sm:py-24 lg:py-28">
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
          <p className="text-base text-muted sm:text-lg">{t("subtitle")}</p>
        </Reveal>

        <RevealGroup className="mt-10 grid gap-6 md:grid-cols-3">
          {cards.map((item) => {
            const Icon = item.icon;
            return (
              <RevealItem key={item.key}>
                <SpotlightCard
                  spotlightColor={item.spotlight}
                  className="h-full p-6"
                >
                  <div className="space-y-4">
                    <span
                      className={`inline-flex size-12 items-center justify-center rounded-xl border ${item.tone}`}
                    >
                      <Icon
                        className="size-6"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </span>
                    <h3 className="font-heading text-xl font-bold text-text">
                      {t(`cards.${item.key}.title`)}
                    </h3>
                    <p className="text-base leading-relaxed text-muted">
                      {t(`cards.${item.key}.desc`)}
                    </p>
                  </div>
                </SpotlightCard>
              </RevealItem>
            );
          })}
        </RevealGroup>
      </div>
    </section>
  );
}
