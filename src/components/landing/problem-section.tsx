"use client";

import {
  Clock,
  KeyRound,
  MessageSquareWarning,
  TrendingDown,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { CountUp } from "@/components/motion/count-up";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ProblemSection(): ReactElement {
  const t = useTranslations("problem");

  const stats = [
    {
      value: 90,
      suffix: t("stats.speedSuffix"),
      label: t("stats.speedLabel"),
    },
    {
      value: 84,
      suffix: t("stats.otpSuffix"),
      label: t("stats.otpLabel"),
    },
    {
      value: 3,
      suffix: t("stats.preventSuffix"),
      label: t("stats.preventLabel"),
    },
  ];

  const timeline = [
    {
      key: "step1",
      title: t("timeline.step1Title"),
      desc: t("timeline.step1Desc"),
      icon: MessageSquareWarning,
      tone: "bg-info-soft text-info border-info/30",
    },
    {
      key: "step2",
      title: t("timeline.step2Title"),
      desc: t("timeline.step2Desc"),
      icon: Clock,
      tone: "bg-suspicious-soft text-text border-suspicious/40",
    },
    {
      key: "step3",
      title: t("timeline.step3Title"),
      desc: t("timeline.step3Desc"),
      icon: KeyRound,
      tone: "bg-dangerous-soft text-dangerous border-dangerous/30",
    },
    {
      key: "step4",
      title: t("timeline.step4Title"),
      desc: t("timeline.step4Desc"),
      icon: TrendingDown,
      tone: "bg-dangerous-soft text-dangerous border-dangerous/30",
    },
  ];

  return (
    <section id="problem" className="py-16 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-3xl space-y-4">
          <Badge
            variant="outline"
            className="border-border bg-surface text-xs font-semibold text-muted"
          >
            {t("eyebrow")}
          </Badge>
          <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
            {t("title")}
          </h2>
          <p className="text-base text-muted sm:text-lg">{t("subtitle")}</p>
        </Reveal>

        <RevealGroup className="mt-12 grid gap-6 md:grid-cols-3">
          {stats.map((stat) => (
            <RevealItem key={stat.label}>
              <Card className="h-full rounded-lg border-border bg-card shadow-sm">
                <CardContent className="p-6">
                  <div className="font-heading text-4xl font-extrabold text-text sm:text-5xl">
                    <CountUp to={stat.value} suffix={stat.suffix} />
                  </div>
                  <p className="mt-2 text-sm text-muted">{stat.label}</p>
                </CardContent>
              </Card>
            </RevealItem>
          ))}
        </RevealGroup>

        <RevealGroup className="relative mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {timeline.map((item) => {
            const Icon = item.icon;
            return (
              <RevealItem key={item.key}>
                <Card className="h-full rounded-lg border-border bg-surface shadow-sm">
                  <CardHeader className="space-y-3">
                    <span
                      className={`inline-flex size-11 items-center justify-center rounded-md border ${item.tone}`}
                    >
                      <Icon
                        className="size-5"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </span>
                    <CardTitle className="font-heading text-lg font-semibold">
                      {item.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-muted">
                      {item.desc}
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
