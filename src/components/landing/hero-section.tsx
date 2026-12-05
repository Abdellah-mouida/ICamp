"use client";

import {
  ArrowRight,
  Link2,
  PauseCircle,
  PhoneCall,
  Play,
  ShieldCheck,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { Magnetic } from "@/components/motion/magnetic";
import { AuroraBackground } from "@/components/shared/aurora-background";
import { GradientText } from "@/components/shared/gradient-text";
import { KenoMark } from "@/components/shared/keno-mark";
import { PhoneFrame } from "@/components/shared/phone-frame";
import { SponsorLogos } from "@/components/shared/sponsor-logos";
import { TrafficLight } from "@/components/shared/traffic-light";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export function HeroSection(): ReactElement {
  const tHero = useTranslations("hero");
  const tBrand = useTranslations("brand");
  const tDemo = useTranslations("demo");

  const floatingChips = [
    {
      key: "call",
      icon: PhoneCall,
      href: "/keno-call",
      position: "hidden sm:inline-flex -start-6 top-16",
    },
    {
      key: "link",
      icon: Link2,
      href: "/keno-link",
      position: "hidden sm:inline-flex -end-6 top-44",
    },
    {
      key: "pause",
      icon: PauseCircle,
      href: "/keno-pause",
      position: "hidden sm:inline-flex -start-4 bottom-20",
    },
  ] as const;

  const trafficLabels = {
    safe: tDemo("riskLevels.safe"),
    suspicious: tDemo("riskLevels.suspicious"),
    dangerous: tDemo("riskLevels.dangerous"),
  };

  return (
    <AuroraBackground className="border-b border-border py-14 sm:py-22 lg:py-26">
      <section id="top">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge
                variant="outline"
                className="keno-glass border-border px-3 py-1 text-xs font-medium text-muted"
              >
                {tHero("eyebrow")}
              </Badge>
              <Badge
                variant="outline"
                className="border-brand/35 bg-brand-soft px-3 py-1 text-xs font-semibold text-brand"
              >
                <span
                  aria-hidden="true"
                  className="me-1.5 inline-block size-2 rounded-full bg-[var(--keno-yellow)]"
                />
                {tBrand("demoBadge")}
              </Badge>
            </div>

            <h1 className="font-heading text-4xl leading-[1.06] font-extrabold tracking-tight text-text sm:text-5xl lg:text-[3.65rem]">
              {tHero("headlineLead")}{" "}
              <GradientText>{tHero("headlineAccent")}</GradientText>{" "}
              {tHero("headlineTail")}
            </h1>

            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 font-heading text-lg font-bold text-text">
                <KenoMark size="xs" pulse />
                <span>« {tBrand("tagline")} »</span>
              </span>
              <span className="text-sm font-medium text-muted">
                · {tBrand("secondaryTagline")}
              </span>
            </div>

            <p className="max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              {tHero("subheadline")}
            </p>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
              <Magnetic>
                <div className="keno-border-beam rounded-xl p-[1.5px]">
                  <Button
                    asChild
                    size="lg"
                    className="brand-gradient min-h-[48px] w-full rounded-[11px] px-6 text-base font-semibold text-white shadow-brand transition-transform hover:brightness-110 sm:w-auto"
                  >
                    <Link href="/demo">
                      {tHero("primaryCta")}
                      <ArrowRight
                        className="ms-2 size-4 rtl:rotate-180"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </Link>
                  </Button>
                </div>
              </Magnetic>

              <Button
                asChild
                variant="outline"
                size="lg"
                className="keno-glass min-h-[48px] w-full rounded-xl border-border px-6 text-base font-semibold text-text hover:bg-surface sm:w-auto"
              >
                <Link href="/demo/jury">
                  <Play
                    className="me-2 size-4 text-[var(--keno-yellow-ink)]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  {tHero("secondaryCta")}
                </Link>
              </Button>

              <Link
                href="/projet"
                className="inline-flex min-h-[44px] items-center justify-center px-3 text-sm font-semibold text-brand underline-offset-4 hover:underline"
              >
                {tHero("projectCta")}
              </Link>
            </div>

            <div className="pt-2">
              <SponsorLogos size="sm" priority />
            </div>
          </div>

          <div className="relative flex justify-center lg:col-span-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-6 rounded-full bg-[radial-gradient(circle_at_45%_40%,rgba(71,21,233,0.34),transparent_62%),radial-gradient(circle_at_70%_70%,rgba(255,210,31,0.16),transparent_55%)] blur-2xl"
            />

            <div className="relative">
              {floatingChips.map((chip) => {
                const Icon = chip.icon;
                return (
                  <Link
                    key={chip.key}
                    href={chip.href}
                    className={`keno-glass absolute z-20 min-h-[40px] items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold text-text shadow-lg transition-transform hover:scale-105 ${chip.position}`}
                  >
                    <Icon
                      className="size-3.5 text-[var(--keno-yellow-ink)]"
                      strokeWidth={1.85}
                      aria-hidden="true"
                    />
                    <span>{tHero(`chips.${chip.key}`)}</span>
                  </Link>
                );
              })}

              <PhoneFrame
                title={tHero("phoneHeader")}
                badgeText={tBrand("demoBadge")}
              >
                <div className="space-y-3">
                  {/* Background virtual transfer dimmed behind Keno Pause */}
                  <div className="rounded-xl border border-border bg-card/70 p-3 opacity-65">
                    <div className="flex items-center justify-between text-xs text-muted">
                      <span>Banque Démo</span>
                      <span className="inline-flex items-center gap-1 text-safe">
                        <ShieldCheck
                          className="size-3.5"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        SSL
                      </span>
                    </div>
                    <p className="mt-1 font-heading text-lg font-extrabold text-text tabular-nums">
                      2 800,00 MAD
                    </p>
                    <p className="text-[11px] text-muted">
                      {tHero("phoneShieldSubtitle")}
                    </p>
                  </div>

                  {/* Signature Keno Pause overlay inside the phone */}
                  <div className="keno-glass rounded-2xl border border-[var(--keno-yellow)]/50 p-4 shadow-md">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 font-heading text-xs font-extrabold text-text">
                        <KenoMark size="xs" pulse />
                        <span>{tHero("phoneShieldTitle")}</span>
                      </span>
                      <span className="rounded-full bg-[var(--keno-yellow)] px-2 py-0.5 font-mono text-[10px] font-extrabold text-ink tabular-nums">
                        12s
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-muted">
                      {tHero("phoneTrafficLabel")}
                    </p>
                    <div className="mt-2.5">
                      <TrafficLight
                        state="SUSPICIOUS"
                        labels={trafficLabels}
                        size="sm"
                      />
                    </div>
                  </div>

                  {/* 3 Keno moments quick links */}
                  <div className="grid grid-cols-3 gap-1.5 text-center text-[11px] font-semibold">
                    <Link
                      href="/keno-call"
                      className="rounded-xl border border-border bg-card px-2 py-2 text-text hover:border-brand/50"
                    >
                      {tHero("phoneModules.call")}
                    </Link>
                    <Link
                      href="/keno-link"
                      className="rounded-xl border border-border bg-card px-2 py-2 text-text hover:border-brand/50"
                    >
                      {tHero("phoneModules.link")}
                    </Link>
                    <Link
                      href="/keno-pause"
                      className="rounded-xl border border-[var(--keno-yellow)]/50 bg-[var(--keno-yellow-soft)] px-2 py-2 text-text hover:brightness-105"
                    >
                      {tHero("phoneModules.pause")}
                    </Link>
                  </div>
                </div>
              </PhoneFrame>
            </div>
          </div>
        </div>
      </section>
    </AuroraBackground>
  );
}
