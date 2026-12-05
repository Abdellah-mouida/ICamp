"use client";

import { ArrowRight, CheckCircle2, Sparkles, Wallet } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { Reveal } from "@/components/motion/reveal";
import { GlassCard } from "@/components/shared/glass-card";
import { KenoMark } from "@/components/shared/keno-mark";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export function BankTeaserSection(): ReactElement {
  const t = useTranslations("bankTeaser");
  const tBrand = useTranslations("brand");
  const features = t.raw("features") as string[];

  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <GlassCard className="overflow-hidden border-brand/30 p-6 sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <Reveal className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant="outline"
                    className="border-brand/35 bg-brand-soft text-xs font-semibold text-brand"
                  >
                    <Sparkles
                      className="me-1.5 size-3.5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    {t("eyebrow")}
                  </Badge>
                  <Badge
                    variant="outline"
                    className="border-border bg-surface text-xs font-semibold text-muted"
                  >
                    {tBrand("demoBadge")}
                  </Badge>
                </div>

                <h2 className="font-heading text-3xl font-bold tracking-tight text-text sm:text-4xl">
                  {t("titleLead")}{" "}
                  <span className="text-brand">{t("titleAccent")}</span>
                </h2>
                <p className="text-base leading-relaxed text-muted">
                  {t("subtitle")}
                </p>
              </Reveal>

              <ul className="space-y-2.5 text-sm text-text">
                {features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 size-4 shrink-0 text-safe"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  asChild
                  size="lg"
                  className="brand-gradient min-h-[44px] rounded-xl px-6 font-semibold text-white shadow-brand"
                >
                  <Link href="/demo">
                    {t("cta")}
                    <ArrowRight
                      className="ms-2 size-4 rtl:rotate-180"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="min-h-[44px] rounded-xl border-border bg-surface px-5 font-semibold text-text"
                >
                  <Link href="/login">{t("secondaryCta")}</Link>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-border bg-bg/90 p-5 shadow-lg">
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <span className="flex items-center gap-2 font-heading text-sm font-bold text-text">
                    <KenoMark size="xs" />
                    <span>Banque Démo</span>
                  </span>
                  <span className="rounded-full bg-[var(--keno-yellow)] px-2.5 py-0.5 text-[11px] font-extrabold text-ink">
                    Mode test
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between rounded-xl border border-border bg-card p-4">
                  <div>
                    <p className="text-xs text-muted">Compte Courant (Démo)</p>
                    <p className="mt-1 font-heading text-xl font-extrabold text-text tabular-nums">
                      14 620,00 MAD
                    </p>
                  </div>
                  <Wallet
                    className="size-7 text-brand"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs font-semibold">
                  <Link
                    href="/keno-call"
                    className="rounded-xl border border-border bg-surface px-2 py-2.5 text-text transition-colors hover:border-brand/50"
                  >
                    Keno Call
                  </Link>
                  <Link
                    href="/keno-link"
                    className="rounded-xl border border-border bg-surface px-2 py-2.5 text-text transition-colors hover:border-brand/50"
                  >
                    Keno Link
                  </Link>
                  <Link
                    href="/keno-pause"
                    className="rounded-xl border border-[var(--keno-yellow)]/50 bg-[var(--keno-yellow-soft)] px-2 py-2.5 text-text transition-colors hover:brightness-105"
                  >
                    Keno Pause
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>
    </section>
  );
}
