"use client";

import { KeyRound, MessageSquareWarning, PhoneCall } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ProblemSection(): ReactElement {
  const t = useTranslations("problem");

  const cards = [
    {
      key: "sms",
      icon: MessageSquareWarning,
      tone: "border-suspicious/35 bg-suspicious-soft text-suspicious",
    },
    {
      key: "otp",
      icon: KeyRound,
      tone: "border-dangerous/30 bg-dangerous-soft text-dangerous",
    },
    {
      key: "advisor",
      icon: PhoneCall,
      tone: "border-dangerous/30 bg-dangerous-soft text-dangerous",
    },
  ] as const;

  return (
    <section id="problem" className="py-16 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl space-y-3">
          <Badge
            variant="outline"
            className="border-border bg-surface text-xs font-semibold text-muted"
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
                <Card className="h-full rounded-2xl border-border bg-card shadow-sm transition-shadow duration-300 hover:shadow-md">
                  <CardHeader className="space-y-3">
                    <span
                      className={`inline-flex size-12 items-center justify-center rounded-xl border ${item.tone}`}
                    >
                      <Icon
                        className="size-6"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </span>
                    <CardTitle className="font-heading text-xl font-bold text-text">
                      {t(`cards.${item.key}.title`)}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-base leading-relaxed text-muted">
                      {t(`cards.${item.key}.desc`)}
                    </p>
                  </CardContent>
                </Card>
              </RevealItem>
            );
          })}
        </RevealGroup>
      </div>
    </section>
  );
}
