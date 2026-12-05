"use client";

import {
  ArrowRight,
  BotMessageSquare,
  CheckCircle2,
  CreditCard,
  Link2,
  Loader2,
  PauseCircle,
  PhoneCall,
  Presentation,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactElement, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AuroraBackground } from "@/components/shared/aurora-background";
import { GlassCard, SpotlightCard } from "@/components/shared/glass-card";
import { KenoMark } from "@/components/shared/keno-mark";
import { MandatoryNotices } from "@/components/shared/mandatory-notices";
import { SponsorLogos } from "@/components/shared/sponsor-logos";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LocaleSwitcher } from "@/components/ui/locale-switcher";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Link, useRouter } from "@/i18n/navigation";

export function DemoHub(): ReactElement {
  const t = useTranslations("demoHub");
  const tBrand = useTranslations("brand");
  const router = useRouter();

  const [sessionReady, setSessionReady] = useState(false);
  const [launchingPath, setLaunchingPath] = useState<string | null>(null);
  const [resetting, setResetting] = useState(false);
  const ensurePromiseRef = useRef<Promise<boolean> | null>(null);

  async function initGuestSession(action: "start" | "reset" = "start"): Promise<boolean> {
    try {
      const res = await fetch("/api/demo/guest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ persona: "student", action }),
      });
      if (res.ok) {
        setSessionReady(true);
        return true;
      }
    } catch {
      // Guest session failed — allow fallback navigation
    }
    return false;
  }

  useEffect(() => {
    let active = true;
    const promise = fetch("/api/demo/guest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ persona: "student", action: "start" }),
    })
      .then((res) => {
        if (res.ok && active) {
          setSessionReady(true);
          return true;
        }
        return false;
      })
      .catch(() => false);
    ensurePromiseRef.current = promise;
    return () => {
      active = false;
    };
  }, []);

  async function launchModule(href: string): Promise<void> {
    setLaunchingPath(href);
    try {
      if (!sessionReady) {
        if (ensurePromiseRef.current) {
          await ensurePromiseRef.current;
        } else {
          await initGuestSession("start");
        }
      }
      router.push(href);
    } finally {
      setLaunchingPath(null);
    }
  }

  async function handleReset(): Promise<void> {
    setResetting(true);
    try {
      await initGuestSession("reset");
      toast.success(t("resetSuccess"));
    } finally {
      setResetting(false);
    }
  }

  const modules = [
    {
      id: "call",
      href: "/keno-call",
      icon: PhoneCall,
      colorClass: "bg-dangerous-soft text-dangerous border-dangerous/30",
      spotlight: "blue" as const,
      title: t("modules.call.title"),
      desc: t("modules.call.desc"),
      cta: t("modules.call.cta"),
    },
    {
      id: "link",
      href: "/keno-link",
      icon: Link2,
      colorClass: "bg-brand-soft text-brand border-brand/35",
      spotlight: "blue" as const,
      title: t("modules.link.title"),
      desc: t("modules.link.desc"),
      cta: t("modules.link.cta"),
    },
    {
      id: "pause",
      href: "/keno-pause",
      icon: PauseCircle,
      colorClass:
        "bg-[var(--keno-yellow-soft)] text-[var(--keno-yellow-ink)] border-[var(--keno-yellow)]/45",
      spotlight: "yellow" as const,
      title: t("modules.pause.title"),
      desc: t("modules.pause.desc"),
      cta: t("modules.pause.cta"),
    },
  ];

  return (
    <AuroraBackground className="min-h-screen bg-bg text-text">
      <header className="glass-surface sticky top-0 z-30 border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex min-h-[44px] items-center gap-2.5 font-heading text-base font-extrabold text-text"
            >
              <KenoMark size="sm" pulse />
              <span>{tBrand("name")}</span>
            </Link>
            <Badge className="rounded-full bg-brand-soft px-3 py-1 text-[11px] font-semibold text-brand">
              {tBrand("demoBadge")}
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <LocaleSwitcher />
            <ThemeToggle />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={resetting}
              onClick={() => void handleReset()}
              className="min-h-[40px] rounded-xl border-border bg-surface text-xs font-semibold text-text"
            >
              {resetting ? (
                <Loader2 className="me-1.5 size-4 animate-spin" aria-hidden="true" />
              ) : (
                <RotateCcw className="me-1.5 size-4" strokeWidth={1.75} aria-hidden="true" />
              )}
              {t("resetButton")}
            </Button>
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6">
        <GlassCard className="p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="border-border bg-surface text-xs font-semibold text-text">
                  <Sparkles className="me-1.5 size-3.5 text-[var(--keno-yellow-ink)]" strokeWidth={1.75} aria-hidden="true" />
                  {t("eyebrow")}
                </Badge>
                {sessionReady ? (
                  <Badge className="bg-safe-soft text-xs font-semibold text-safe">
                    <CheckCircle2 className="me-1.5 size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    {t("guestReady")}
                  </Badge>
                ) : null}
              </div>
              <h1 className="font-heading text-3xl font-extrabold tracking-tight text-text sm:text-4xl">
                {t("title")}
              </h1>
              <p className="text-base text-muted">{t("subtitle")}</p>
            </div>

            <div className="flex flex-wrap gap-3">
              <div className="keno-border-beam rounded-2xl p-[1.5px]">
                <Button
                  asChild
                  size="lg"
                  className="brand-gradient min-h-[48px] rounded-[14px] px-6 font-semibold text-white shadow-brand"
                >
                  <Link href="/demo/jury">
                    <Presentation className="me-2 size-5" strokeWidth={1.75} aria-hidden="true" />
                    {t("juryCta")}
                  </Link>
                </Button>
              </div>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => void launchModule("/bank")}
                className="min-h-[48px] rounded-2xl border-border bg-surface px-5 font-semibold text-text"
              >
                <CreditCard className="me-2 size-4" strokeWidth={1.75} aria-hidden="true" />
                {t("bankCta")}
              </Button>
            </div>
          </div>
        </GlassCard>

        <div className="grid gap-6 md:grid-cols-3">
          {modules.map((mod) => {
            const Icon = mod.icon;
            const isLaunching = launchingPath === mod.href;
            return (
              <SpotlightCard
                key={mod.id}
                spotlightColor={mod.spotlight}
                className="flex flex-col justify-between p-6"
              >
                <div className="space-y-4">
                  <div
                    className={`flex size-12 items-center justify-center rounded-2xl border ${mod.colorClass}`}
                  >
                    <Icon className="size-6" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <div className="space-y-1.5">
                    <h2 className="font-heading text-xl font-bold text-text">
                      {mod.title}
                    </h2>
                    <p className="text-sm leading-relaxed text-muted">{mod.desc}</p>
                  </div>
                </div>

                <Button
                  type="button"
                  disabled={isLaunching}
                  onClick={() => void launchModule(mod.href)}
                  className="brand-gradient mt-6 min-h-[44px] w-full rounded-xl font-semibold text-white"
                >
                  {isLaunching ? (
                    <Loader2 className="me-2 size-4 animate-spin" aria-hidden="true" />
                  ) : null}
                  {mod.cta}
                  <ArrowRight
                    className="ms-2 size-4 rtl:rotate-180"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </Button>
              </SpotlightCard>
            );
          })}
        </div>

        <div className="space-y-6">
          <MandatoryNotices />
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
            <SponsorLogos size="sm" />
            <div className="flex flex-wrap gap-3 text-sm font-medium">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => void launchModule("/ask")}
                className="min-h-[40px] gap-1.5 text-brand"
              >
                <BotMessageSquare className="size-4" strokeWidth={1.75} aria-hidden="true" />
                {t("askLink")}
              </Button>
              <Link
                href="/projet"
                className="inline-flex min-h-[40px] items-center px-3 text-brand hover:underline"
              >
                {t("projetLink")}
              </Link>
              <Link
                href="/login"
                className="inline-flex min-h-[40px] items-center px-3 text-muted hover:text-text hover:underline"
              >
                {t("personaPickerLink")}
              </Link>
            </div>
          </div>
        </div>
      </main>
    </AuroraBackground>
  );
}
