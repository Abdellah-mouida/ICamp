"use client";

import {
  ArrowLeftRight,
  Flag,
  GraduationCap,
  MessageCircleHeart,
  ScanSearch,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { Tilt } from "@/components/motion/tilt";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function FeaturesSection(): ReactElement {
  const t = useTranslations("features");

  const items = [
    {
      key: "analyzer",
      icon: ScanSearch,
      span: "md:col-span-2 lg:col-span-2",
    },
    {
      key: "guard",
      icon: ArrowLeftRight,
      span: "md:col-span-1 lg:col-span-1",
    },
    {
      key: "coach",
      icon: MessageCircleHeart,
      span: "md:col-span-1 lg:col-span-1",
    },
    {
      key: "academy",
      icon: GraduationCap,
      span: "md:col-span-1 lg:col-span-1",
    },
    {
      key: "reports",
      icon: Flag,
      span: "md:col-span-1 lg:col-span-1",
    },
  ] as const;

  return (
    <section id="features" className="py-16 sm:py-24 lg:py-32">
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

        <RevealGroup className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <RevealItem key={item.key} className={item.span}>
                <Tilt>
                  <Card className="h-full rounded-lg border-border bg-card shadow-sm transition-shadow duration-300 hover:shadow-md">
                    <CardHeader className="flex flex-row items-start justify-between gap-4">
                      <span className="brand-gradient inline-flex size-11 items-center justify-center rounded-md text-white shadow-sm">
                        <Icon
                          className="size-5"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </span>
                      <Badge
                        variant="outline"
                        className="border-border bg-surface text-xs text-muted"
                      >
                        {t(`items.${item.key}.tag`)}
                      </Badge>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <CardTitle className="font-heading text-xl font-semibold">
                        {t(`items.${item.key}.title`)}
                      </CardTitle>
                      <p className="text-sm leading-relaxed text-muted">
                        {t(`items.${item.key}.desc`)}
                      </p>
                    </CardContent>
                  </Card>
                </Tilt>
              </RevealItem>
            );
          })}
        </RevealGroup>
      </div>
    </section>
  );
}
