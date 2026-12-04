"use client";

import {
  ArrowRight,
  BrainCircuit,
  Database,
  EyeOff,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  User,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Fragment, type ReactElement } from "react";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export function ArchitectureSection(): ReactElement {
  const t = useTranslations("architecture");

  const nodes = [
    { key: "customer", icon: User },
    { key: "nextjs", icon: Server },
    { key: "redaction", icon: EyeOff },
    { key: "heuristics", icon: SlidersHorizontal },
    { key: "ai", icon: BrainCircuit },
    { key: "verdict", icon: ShieldCheck },
    { key: "database", icon: Database },
  ] as const;

  return (
    <section className="py-16 sm:py-24 lg:py-32">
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

        <RevealGroup className="mt-12 grid items-stretch gap-3 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center lg:justify-between">
          {nodes.map((node, index) => {
            const Icon = node.icon;
            return (
              <Fragment key={node.key}>
                <RevealItem className="lg:min-w-[138px] lg:flex-1">
                  <Card className="h-full rounded-lg border-border bg-card shadow-sm transition-transform duration-300 hover:-translate-y-0.5 hover:shadow-md">
                    <CardContent className="flex flex-col items-start gap-2.5 p-4">
                      <span className="inline-flex size-9 items-center justify-center rounded-md bg-info-soft text-info">
                        <Icon
                          className="size-4"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </span>
                      <div>
                        <p className="font-heading text-sm font-bold text-text">
                          {t(`nodes.${node.key}.title`)}
                        </p>
                        <p className="text-xs text-muted">
                          {t(`nodes.${node.key}.desc`)}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </RevealItem>
                {index < nodes.length - 1 ? (
                  <ArrowRight
                    className="hidden size-4 shrink-0 text-muted lg:block rtl:rotate-180"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                ) : null}
              </Fragment>
            );
          })}
        </RevealGroup>
      </div>
    </section>
  );
}
