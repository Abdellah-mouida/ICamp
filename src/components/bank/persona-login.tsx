"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Briefcase,
  GraduationCap,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { type ReactElement, useState, useTransition } from "react";
import { toast } from "sonner";
import { loginDemoPersonaAction } from "@/app/[locale]/(bank)/login/actions";
import { SponsorLogos } from "@/components/shared/sponsor-logos";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DemoPersonaSummary } from "@/lib/bank";
import { cn } from "@/lib/utils";

interface PersonaLoginProps {
  personas: DemoPersonaSummary[];
  dbError: boolean;
  nextPath?: string;
}

function getPersonaIcon(persona: string) {
  switch (persona) {
    case "student":
      return GraduationCap;
    case "retiree":
      return HeartHandshake;
    default:
      return Briefcase;
  }
}

export function PersonaLogin({
  personas,
  dbError,
  nextPath,
}: PersonaLoginProps): ReactElement {
  const t = useTranslations("bank.login");
  const tBrand = useTranslations("brand");
  const locale = useLocale() as "fr" | "en" | "ar";
  const prefersReducedMotion = useReducedMotion();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function formatBalance(amount: number): string {
    return new Intl.NumberFormat(
      locale === "ar" ? "ar-MA" : locale === "en" ? "en-US" : "fr-MA",
      {
        style: "currency",
        currency: "MAD",
        maximumFractionDigits: 0,
      },
    ).format(amount);
  }

  function handleSelect(userId: string): void {
    setPendingId(userId);
    startTransition(async () => {
      const res = await loginDemoPersonaAction(userId, locale, nextPath);
      if (res?.error) {
        setPendingId(null);
        toast.error(t("loginError"));
      }
    });
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
      <div className="mx-auto max-w-2xl space-y-4 text-center">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Badge
            variant="outline"
            className="border-info/30 bg-info-soft px-3 py-1 text-xs font-semibold text-text"
          >
            <ShieldCheck
              className="me-1.5 size-3.5 text-info"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            {tBrand("demoBadge")}
          </Badge>
          <Badge
            variant="outline"
            className="border-border bg-surface px-3 py-1 text-xs font-medium text-muted"
          >
            <Sparkles
              className="me-1.5 size-3.5 text-accent"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            {t("noPasswordBadge")}
          </Badge>
        </div>

        <h1 className="font-heading text-3xl font-extrabold tracking-tight text-text sm:text-4xl">
          {t("title")}
        </h1>
        <p className="text-base text-muted sm:text-lg">{t("subtitle")}</p>
      </div>

      {dbError ? (
        <Card className="mx-auto mt-10 max-w-xl border-dangerous/30 bg-dangerous-soft">
          <CardContent className="p-6 text-center text-sm text-text">
            {t("dbError")}
          </CardContent>
        </Card>
      ) : personas.length === 0 ? (
        <Card className="mx-auto mt-10 max-w-xl border-border bg-card">
          <CardContent className="p-8 text-center text-sm text-muted">
            {t("empty")}
          </CardContent>
        </Card>
      ) : (
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {personas.map((p, index) => {
            const Icon = getPersonaIcon(p.persona);
            const roleKey =
              p.persona === "student" || p.persona === "retiree" || p.persona === "smb"
                ? p.persona
                : "smb";
            const busy = isPending && pendingId === p.id;

            return (
              <motion.div
                key={p.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.35,
                  delay: prefersReducedMotion ? 0 : index * 0.08,
                }}
                whileHover={prefersReducedMotion ? undefined : { y: -4 }}
              >
                <Card
                  className={cn(
                    "flex h-full flex-col justify-between rounded-xl border-border bg-card shadow-sm transition-shadow hover:shadow-lg",
                    busy && "ring-2 ring-primary",
                  )}
                >
                  <CardHeader className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="brand-gradient flex size-12 items-center justify-center rounded-xl text-white shadow-sm">
                        <Icon className="size-6" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                      <Badge
                        variant="outline"
                        className="border-safe/30 bg-safe-soft text-xs font-semibold text-safe tabular-nums"
                      >
                        {t("securityLabel", { score: p.securityScore })}
                      </Badge>
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                        {t(`roles.${roleKey}.badge`)}
                      </p>
                      <CardTitle className="mt-1 font-heading text-xl font-bold text-text">
                        {p.name}
                      </CardTitle>
                      <p className="mt-2 text-sm leading-relaxed text-muted">
                        {t(`roles.${roleKey}.desc`)}
                      </p>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4 pt-0">
                    <div className="rounded-lg border border-border bg-surface p-3.5">
                      <p className="text-xs text-muted">{t("demoBalance")}</p>
                      <p className="mt-0.5 font-heading text-xl font-bold tabular-nums text-text">
                        {formatBalance(p.totalBalance)}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {t("accountsCount", { count: p.accountCount })}
                      </p>
                    </div>

                    <Button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleSelect(p.id)}
                      className="brand-gradient min-h-[44px] w-full rounded-md font-semibold text-white shadow-sm hover:brightness-105"
                    >
                      <span>{busy ? t("signingIn") : t("enterCta")}</span>
                      <ArrowRight
                        className="ms-2 size-4 rtl:rotate-180"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      <div className="mt-12 flex justify-center border-t border-border pt-8">
        <SponsorLogos size="md" />
      </div>
    </div>
  );
}
