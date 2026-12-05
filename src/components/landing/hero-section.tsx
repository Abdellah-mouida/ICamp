"use client";

import {
  ArrowRight,
  Link2,
  MessageCircleHeart,
  PhoneCall,
  Play,
  ShieldCheck,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { AnimatedShield } from "@/components/motion/animated-shield";
import { GradientMesh } from "@/components/motion/gradient-mesh";
import { Magnetic } from "@/components/motion/magnetic";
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

  const phoneModules = [
    {
      key: "call",
      icon: PhoneCall,
      href: "/call-guardian",
      tone: "bg-brand-teal-soft text-brand-teal",
    },
    {
      key: "coach",
      icon: MessageCircleHeart,
      href: "/coach",
      tone: "bg-info-soft text-info",
    },
    {
      key: "link",
      icon: Link2,
      href: "/link-checker",
      tone: "bg-safe-soft text-safe",
    },
  ] as const;

  const trafficLabels = {
    safe: tDemo("riskLevels.safe"),
    suspicious: tDemo("riskLevels.suspicious"),
    dangerous: tDemo("riskLevels.dangerous"),
  };

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-border py-16 sm:py-24 lg:py-28"
    >
      <GradientMesh />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="space-y-6 lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge
              variant="outline"
              className="border-border bg-surface/90 px-3 py-1 text-xs font-medium text-muted"
            >
              {tHero("eyebrow")}
            </Badge>
            <Badge
              variant="outline"
              className="border-brand-teal/30 bg-brand-teal-soft px-3 py-1 text-xs font-semibold text-brand-teal"
            >
              <ShieldCheck
                className="me-1.5 size-3.5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              {tBrand("demoBadge")}
            </Badge>
          </div>

          <h1 className="font-heading text-4xl leading-[1.08] font-extrabold tracking-tight text-text sm:text-5xl lg:text-[3.5rem]">
            {tHero("headlineLead")}{" "}
            <span className="text-brand">{tHero("headlineAccent")}</span>{" "}
            {tHero("headlineTail")}
          </h1>

          <p className="font-heading text-lg font-semibold text-brand-teal">
            « {tBrand("tagline")} »
          </p>

          <p className="max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            {tHero("subheadline")}
          </p>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
            <Magnetic>
              <Button
                asChild
                size="lg"
                className="brand-gradient min-h-[48px] w-full rounded-xl px-6 text-base font-semibold text-white shadow-brand transition-transform hover:brightness-105 sm:w-auto"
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
            </Magnetic>

            <Button
              asChild
              variant="outline"
              size="lg"
              className="min-h-[48px] w-full rounded-xl border-border bg-surface px-6 text-base font-semibold text-text hover:bg-card sm:w-auto"
            >
              <Link href="/demo/jury">
                <Play
                  className="me-2 size-4 text-brand"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                {tHero("secondaryCta")}
              </Link>
            </Button>

            <Link
              href="/projet"
              className="inline-flex min-h-[44px] items-center justify-center px-3 text-sm font-semibold text-brand-teal underline-offset-4 hover:underline"
            >
              {tHero("projectCta")}
            </Link>
          </div>

          <div className="pt-2">
            <SponsorLogos size="sm" priority />
          </div>
        </div>

        <div className="relative flex justify-center lg:col-span-6">
          <PhoneFrame
            title={tHero("phoneHeader")}
            badgeText={tBrand("demoBadge")}
          >
            <div className="space-y-4">
              <div className="flex flex-col items-center rounded-2xl border border-border bg-card p-5 text-center shadow-sm">
                <AnimatedShield className="mb-2" />
                <div className="inline-flex items-center gap-1.5 rounded-full bg-safe-soft px-3 py-1 text-xs font-bold text-safe">
                  <ShieldCheck
                    className="size-4"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>{tHero("phoneShieldTitle")}</span>
                </div>
                <p className="mt-1.5 text-xs text-muted">
                  {tHero("phoneShieldSubtitle")}
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-card p-3">
                <p className="mb-2 text-[11px] font-semibold tracking-wide text-muted uppercase">
                  {tHero("phoneTrafficLabel")}
                </p>
                <TrafficLight state="SAFE" labels={trafficLabels} size="sm" />
              </div>

              <div className="space-y-2">
                {phoneModules.map((mod) => {
                  const Icon = mod.icon;
                  return (
                    <Link
                      key={mod.key}
                      href={mod.href}
                      className="flex min-h-[44px] items-center justify-between rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm font-semibold text-text transition-colors hover:border-brand-teal/40"
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          className={`inline-flex size-8 items-center justify-center rounded-lg ${mod.tone}`}
                        >
                          <Icon
                            className="size-4"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        </span>
                        <span>{tHero(`phoneModules.${mod.key}`)}</span>
                      </span>
                      <ArrowRight
                        className="size-4 text-muted rtl:rotate-180"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </Link>
                  );
                })}
              </div>
            </div>
          </PhoneFrame>
        </div>
      </div>
    </section>
  );
}
