"use client";

import {
  ArrowRight,
  Fingerprint,
  Link2,
  MessageCircleHeart,
  PhoneCall,
  ShieldAlert,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactElement, useState } from "react";
import { Reveal } from "@/components/motion/reveal";
import { PhoneFrame } from "@/components/shared/phone-frame";
import {
  TrafficLight,
  type TrafficLightState,
} from "@/components/shared/traffic-light";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type ModuleKey = "call" | "coach" | "link";

export function ModulesSection(): ReactElement {
  const t = useTranslations("modules");
  const tBrand = useTranslations("brand");
  const tDemo = useTranslations("demo");
  const [active, setActive] = useState<ModuleKey>("call");

  const modules: Array<{
    key: ModuleKey;
    href: string;
    icon: typeof PhoneCall;
    isSimulation: boolean;
    lightLevel: TrafficLightState;
  }> = [
    {
      key: "call",
      href: "/call-guardian",
      icon: PhoneCall,
      isSimulation: true,
      lightLevel: "DANGEROUS",
    },
    {
      key: "coach",
      href: "/coach",
      icon: MessageCircleHeart,
      isSimulation: true,
      lightLevel: "SUSPICIOUS",
    },
    {
      key: "link",
      href: "/link-checker",
      icon: Link2,
      isSimulation: false,
      lightLevel: "DANGEROUS",
    },
  ];

  const current = modules.find((m) => m.key === active) ?? modules[0];
  const CurrentIcon = current.icon;

  const trafficLabels = {
    safe: tDemo("riskLevels.safe"),
    suspicious: tDemo("riskLevels.suspicious"),
    dangerous: tDemo("riskLevels.dangerous"),
  };

  return (
    <section
      id="modules"
      className="border-y border-border bg-surface py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl space-y-3">
          <Badge
            variant="outline"
            className="border-border bg-card text-xs font-semibold text-muted"
          >
            {t("eyebrow")}
          </Badge>
          <h2 className="font-heading text-3xl font-bold tracking-tight text-text sm:text-4xl">
            {t("titleLead")}{" "}
            <span className="text-brand">{t("titleAccent")}</span>{" "}
            {t("titleTail")}
          </h2>
          <p className="text-base text-muted sm:text-lg">{t("subtitle")}</p>
        </Reveal>

        <div className="mt-12 grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            {modules.map((mod) => {
              const Icon = mod.icon;
              const isActive = mod.key === active;
              return (
                <button
                  key={mod.key}
                  type="button"
                  onClick={() => setActive(mod.key)}
                  className={cn(
                    "w-full rounded-2xl border p-5 text-start transition-all duration-300",
                    isActive
                      ? "border-brand/60 bg-card shadow-md"
                      : "border-border bg-bg/70 opacity-85 hover:opacity-100",
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          "inline-flex size-11 shrink-0 items-center justify-center rounded-xl border",
                          isActive
                            ? "border-brand-teal/30 bg-brand-teal-soft text-brand-teal"
                            : "border-border bg-surface text-muted",
                        )}
                      >
                        <Icon
                          className="size-5"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </span>
                      <div>
                        <h3 className="font-heading text-lg font-bold text-text">
                          {t(`items.${mod.key}.title`)}
                        </h3>
                        <span className="text-xs font-semibold text-brand-teal">
                          {t(`items.${mod.key}.tag`)}
                        </span>
                      </div>
                    </div>
                    {mod.isSimulation && (
                      <Badge
                        variant="outline"
                        className="border-border bg-surface text-[11px] font-semibold text-muted"
                      >
                        {t("simulationTag")}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    {t(`items.${mod.key}.desc`)}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="flex justify-center lg:col-span-6">
            <PhoneFrame
              title={t(`items.${current.key}.title`)}
              badgeText={tBrand("demoBadge")}
            >
              <div className="space-y-4">
                <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-teal-soft text-brand-teal">
                    <CurrentIcon
                      className="size-5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-muted">
                      {t(`items.${current.key}.tag`)}
                    </p>
                    <p className="truncate text-sm font-bold text-text">
                      {t(`items.${current.key}.phoneLine`)}
                    </p>
                  </div>
                </div>

                {current.key === "link" && (
                  <TrafficLight
                    state={current.lightLevel}
                    labels={trafficLabels}
                    size="sm"
                  />
                )}

                {current.key === "coach" && (
                  <div className="flex items-center gap-3 rounded-xl border border-brand-teal/30 bg-brand-teal-soft p-3 text-xs font-semibold text-brand-teal">
                    <Fingerprint
                      className="size-5 shrink-0"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>{t("items.coach.phoneAlert")}</span>
                  </div>
                )}

                {current.key !== "coach" && (
                  <div className="flex items-center gap-3 rounded-xl border border-dangerous/30 bg-dangerous-soft p-3.5 text-xs font-bold text-dangerous">
                    <ShieldAlert
                      className="size-5 shrink-0"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>{t(`items.${current.key}.phoneAlert`)}</span>
                  </div>
                )}

                <Button
                  asChild
                  className="brand-gradient min-h-[44px] w-full rounded-xl font-semibold text-white"
                >
                  <Link href={current.href}>
                    {t("openModule")}
                    <ArrowRight
                      className="ms-2 size-4 rtl:rotate-180"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </Link>
                </Button>
              </div>
            </PhoneFrame>
          </div>
        </div>
      </div>
    </section>
  );
}
