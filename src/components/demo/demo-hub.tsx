"use client";

import {
  ArrowRight,
  Bot,
  CheckCircle2,
  CreditCard,
  Link2,
  Loader2,
  PhoneCall,
  Presentation,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactElement, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { MandatoryNotices } from "@/components/shared/mandatory-notices";
import { SponsorLogos } from "@/components/shared/sponsor-logos";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
      id: "link",
      href: "/link-checker",
      icon: Link2,
      colorClass: "bg-primary/10 text-primary",
      title: t("modules.link.title"),
      desc: t("modules.link.desc"),
      cta: t("modules.link.cta"),
    },
    {
      id: "call",
      href: "/call-guardian",
      icon: PhoneCall,
      colorClass: "bg-accent/15 text-accent-foreground",
      title: t("modules.call.title"),
      desc: t("modules.call.desc"),
      cta: t("modules.call.cta"),
    },
    {
      id: "coach",
      href: "/coach",
      icon: Bot,
      colorClass: "bg-info/10 text-info",
      title: t("modules.coach.title"),
      desc: t("modules.coach.desc"),
      cta: t("modules.coach.cta"),
    },
  ];

  return (
    <div className="min-h-screen bg-bg text-text">
      <header className="sticky top-0 z-30 border-b border-border bg-bg/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-2 font-heading text-base font-bold text-text"
            >
              <span className="brand-gradient flex size-9 items-center justify-center rounded-xl text-white">
                <ShieldCheck className="size-5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span>Vigilance IA</span>
            </Link>
            <Badge className="rounded-full bg-info-soft px-3 py-1 text-[11px] font-semibold text-info">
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
              className="min-h-[40px] rounded-xl text-xs font-semibold"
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
        {/* Header & Jury CTA */}
        <div className="flex flex-col justify-between gap-6 rounded-3xl border border-border bg-card p-6 shadow-sm lg:flex-row lg:items-center lg:p-8">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="border-border bg-surface text-xs font-semibold">
                <Sparkles className="me-1.5 size-3.5 text-primary" strokeWidth={1.75} aria-hidden="true" />
                {t("eyebrow")}
              </Badge>
              {sessionReady ? (
                <Badge className="bg-safe-soft text-xs font-semibold text-safe">
                  <CheckCircle2 className="me-1.5 size-3.5" strokeWidth={1.75} aria-hidden="true" />
                  {t("guestReady")}
                </Badge>
              ) : null}
            </div>
            <h1 className="font-heading text-3xl font-bold tracking-tight text-text sm:text-4xl">
              {t("title")}
            </h1>
            <p className="text-base text-muted">{t("subtitle")}</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              asChild
              size="lg"
              className="brand-gradient min-h-[48px] rounded-2xl px-6 font-semibold text-white shadow-sm"
            >
              <Link href="/demo/jury">
                <Presentation className="me-2 size-5" strokeWidth={1.75} aria-hidden="true" />
                {t("juryCta")}
              </Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => void launchModule("/dashboard")}
              className="min-h-[48px] rounded-2xl px-5 font-semibold"
            >
              <CreditCard className="me-2 size-4" strokeWidth={1.75} aria-hidden="true" />
              {t("bankCta")}
            </Button>
          </div>
        </div>

        {/* 3 Big Module Launch Cards */}
        <div className="grid gap-6 md:grid-cols-3">
          {modules.map((mod) => {
            const Icon = mod.icon;
            const isLaunching = launchingPath === mod.href;
            return (
              <Card
                key={mod.id}
                className="flex flex-col justify-between rounded-3xl border-border bg-card shadow-sm transition-transform hover:-translate-y-0.5"
              >
                <CardHeader className="space-y-4">
                  <div
                    className={`flex size-12 items-center justify-center rounded-2xl ${mod.colorClass}`}
                  >
                    <Icon className="size-6" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <div className="space-y-1.5">
                    <CardTitle className="font-heading text-xl font-bold text-text">
                      {mod.title}
                    </CardTitle>
                    <p className="text-sm leading-relaxed text-muted">{mod.desc}</p>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <Button
                    type="button"
                    disabled={isLaunching}
                    onClick={() => void launchModule(mod.href)}
                    className="min-h-[44px] w-full rounded-xl bg-text font-semibold text-bg hover:bg-text/90"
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
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Footer Strip */}
        <div className="space-y-6">
          <MandatoryNotices />
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
            <SponsorLogos size="sm" />
            <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
              <Link href="/projet" className="underline hover:text-text">
                {t("projetLink")}
              </Link>
              <Link href="/login" className="underline hover:text-text">
                {t("personaPickerLink")}
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
