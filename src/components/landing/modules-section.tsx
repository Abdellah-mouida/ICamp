"use client";

import {
  ArrowRight,
  Link2,
  PauseCircle,
  PhoneCall,
  ShieldAlert,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactElement, useState } from "react";
import { Reveal } from "@/components/motion/reveal";
import { SpotlightCard } from "@/components/shared/glass-card";
import { PauseCard } from "@/components/shared/pause-card";
import { PhoneFrame } from "@/components/shared/phone-frame";
import {
  TrafficLight,
  type TrafficLightState,
} from "@/components/shared/traffic-light";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type ModuleKey = "call" | "link" | "pause";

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
    spotlight: "blue" | "yellow";
  }> = [
    {
      key: "call",
      href: "/keno-call",
      icon: PhoneCall,
      isSimulation: true,
      lightLevel: "DANGEROUS",
      spotlight: "blue",
    },
    {
      key: "link",
      href: "/keno-link",
      icon: Link2,
      isSimulation: false,
      lightLevel: "DANGEROUS",
      spotlight: "blue",
    },
    {
      key: "pause",
      href: "/keno-pause",
      icon: PauseCircle,
      isSimulation: false,
      lightLevel: "SUSPICIOUS",
      spotlight: "yellow",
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
      className="relative border-b border-border bg-bg py-16 sm:py-24 lg:py-28"
    >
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
            <span className="text-brand">{t("titleAccent")}</span>{" "}
            {t("titleTail")}
          </h2>
          <p className="text-base text-muted sm:text-lg">{t("subtitle")}</p>
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {modules.map((mod) => {
            const Icon = mod.icon;
            const isActive = mod.key === active;
            return (
              <SpotlightCard
                key={mod.key}
                spotlightColor={mod.spotlight}
                className={cn(
                  "flex h-full flex-col justify-between p-6 transition-all duration-300",
                  isActive
                    ? "border-brand/60 shadow-brand"
                    : "hover:border-brand/35",
                )}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className={cn(
                        "inline-flex size-12 shrink-0 items-center justify-center rounded-xl border",
                        isActive
                          ? "border-brand/40 bg-brand-soft text-brand"
                          : "border-border bg-surface text-muted",
                      )}
                    >
                      <Icon
                        className="size-5"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge
                        variant="outline"
                        className="border-border bg-surface text-[11px] font-semibold text-brand"
                      >
                        {t(`items.${mod.key}.tag`)}
                      </Badge>
                      {mod.isSimulation && (
                        <Badge
                          variant="outline"
                          className="border-border bg-surface text-[11px] font-semibold text-muted"
                        >
                          {t("simulationTag")}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-heading text-xl font-bold text-text">
                      {t(`items.${mod.key}.title`)}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      {t(`items.${mod.key}.desc`)}
                    </p>
                  </div>

                  {/* Live mini-animation preview per Keno moment */}
                  <div className="rounded-xl border border-border bg-bg/75 p-3">
                    {mod.key === "call" && (
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <span className="h-3 w-1 shrink-0 rounded-full bg-[var(--keno-yellow)] motion-safe:animate-pulse" />
                          <span className="h-5 w-1 shrink-0 rounded-full bg-brand motion-safe:animate-pulse" />
                          <span className="h-4 w-1 shrink-0 rounded-full bg-dangerous motion-safe:animate-pulse" />
                          <span className="ms-1 truncate text-xs font-medium text-text">
                            {t("items.call.phoneLine")}
                          </span>
                        </div>
                        <span className="shrink-0 rounded-full bg-dangerous-soft px-2 py-0.5 text-[10px] font-bold text-dangerous">
                          OTP
                        </span>
                      </div>
                    )}
                    {mod.key === "link" && (
                      <div className="space-y-1.5">
                        <p className="truncate font-mono text-[11px] text-dangerous">
                          {t("items.link.phoneLine")}
                        </p>
                        <div className="flex items-center gap-2">
                          <span className="size-2.5 shrink-0 rounded-full bg-safe/40" />
                          <span className="size-2.5 shrink-0 rounded-full bg-suspicious/40" />
                          <span className="size-2.5 shrink-0 rounded-full bg-dangerous motion-safe:animate-pulse" />
                          <span className="truncate text-[11px] font-semibold text-dangerous">
                            {t("items.link.phoneAlert")}
                          </span>
                        </div>
                      </div>
                    )}
                    {mod.key === "pause" && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex min-w-0 items-center gap-2 text-xs font-semibold text-text">
                          <span className="size-3 shrink-0 rounded-full bg-[var(--keno-yellow)] motion-safe:animate-pulse" />
                          <span className="truncate">
                            {t("items.pause.phoneLine")}
                          </span>
                        </span>
                        <span className="shrink-0 rounded-full bg-[var(--keno-yellow)] px-2 py-0.5 text-[10px] font-extrabold text-ink tabular-nums">
                          12s
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-2 pt-2">
                  <Button
                    type="button"
                    variant={isActive ? "default" : "outline"}
                    size="sm"
                    onClick={() => setActive(mod.key)}
                    className={cn(
                      "min-h-[40px] flex-1 rounded-xl text-xs font-semibold",
                      isActive
                        ? "brand-gradient text-white"
                        : "border-border bg-surface text-text",
                    )}
                  >
                    {t(`items.${mod.key}.title`)}
                  </Button>
                  <Button
                    asChild
                    variant="ghost"
                    size="sm"
                    className="min-h-[40px] rounded-xl text-xs font-semibold text-brand"
                  >
                    <Link href={mod.href}>
                      {t("openModule")}
                      <ArrowRight
                        className="ms-1 size-3.5 rtl:rotate-180"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </Link>
                  </Button>
                </div>
              </SpotlightCard>
            );
          })}
        </div>

        {/* Interactive PhoneFrame detail stage */}
        <div className="mt-12 grid items-center gap-10 rounded-3xl border border-border bg-surface/65 p-6 sm:p-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-brand">
              <CurrentIcon
                className="size-3.5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{t(`items.${current.key}.tag`)}</span>
            </div>
            <h3 className="font-heading text-2xl font-bold text-text sm:text-3xl">
              {t(`items.${current.key}.title`)}
            </h3>
            <p className="text-base leading-relaxed text-muted">
              {t(`items.${current.key}.desc`)}
            </p>
            <Button
              asChild
              className="brand-gradient min-h-[44px] rounded-xl px-5 font-semibold text-white"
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

          <div className="flex justify-center lg:col-span-6">
            <PhoneFrame
              title={t(`items.${current.key}.title`)}
              badgeText={tBrand("demoBadge")}
            >
              <div className="space-y-4">
                <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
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

                {current.key === "pause" ? (
                  <PauseCard
                    riskLevel="SUSPICIOUS"
                    riskLabel={trafficLabels.suspicious}
                    title={t("items.pause.title")}
                    summary={t("items.pause.phoneAlert")}
                    countdownSeconds={12}
                    clues={[t("items.pause.phoneLine")]}
                  />
                ) : (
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
