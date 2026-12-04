import { Flag, OctagonAlert, PhoneCall, Shield, ShieldCheck } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import type { ReactElement } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LocaleSwitcher } from "@/components/ui/locale-switcher";
import { ThemeToggle } from "@/components/ui/theme-toggle";

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export default async function HomePage({
  params,
}: HomePageProps): Promise<ReactElement> {
  const { locale } = await params;
  setRequestLocale(locale);

  const tBrand = await getTranslations("brand");
  const tReflex = await getTranslations("reflex");
  const tControls = await getTranslations("controls");

  const steps = [
    {
      key: "stop",
      title: tReflex("stop"),
      description: tReflex("stopDesc"),
      icon: OctagonAlert,
      toneClass: "border-dangerous/30 bg-dangerous-soft text-dangerous",
    },
    {
      key: "verify",
      title: tReflex("verify"),
      description: tReflex("verifyDesc"),
      icon: PhoneCall,
      toneClass: "border-suspicious/40 bg-suspicious-soft text-text",
    },
    {
      key: "report",
      title: tReflex("report"),
      description: tReflex("reportDesc"),
      icon: Flag,
      toneClass: "border-safe/30 bg-safe-soft text-safe",
    },
  ] as const;

  return (
    <div className="min-h-screen bg-bg text-text">
      <header className="glass-surface sticky top-0 z-30">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="brand-gradient flex size-9 items-center justify-center rounded-md text-white shadow-sm">
              <Shield className="size-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span className="font-heading text-lg font-bold tracking-tight">
              {tBrand("name")}
            </span>
            <Badge
              variant="outline"
              className="border-info/30 bg-info-soft text-text"
            >
              <ShieldCheck
                className="me-1 size-3.5 text-info"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              {tBrand("demoBadge")}
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <LocaleSwitcher />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-16 sm:px-6 lg:px-8">
        <section className="space-y-4">
          <h1 className="font-heading text-4xl font-extrabold tracking-tight sm:text-5xl">
            {tBrand("name")}
          </h1>
          <p className="max-w-2xl text-base text-muted sm:text-lg">
            {tBrand("tagline")}
          </p>
          <p className="text-xs font-medium text-muted">
            {tControls("rtlCheck")}
          </p>
        </section>

        <section
          aria-label="STOP VERIFY REPORT"
          className="grid gap-6 md:grid-cols-3"
        >
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <Card
                key={step.key}
                className="rounded-lg border-border bg-card shadow-sm"
              >
                <CardHeader className="flex flex-row items-center gap-3">
                  <span
                    className={`inline-flex size-10 items-center justify-center rounded-md border ${step.toneClass}`}
                  >
                    <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <CardTitle className="font-heading text-lg font-semibold">
                    <span className="tabular-nums me-2 text-muted">
                      0{index + 1}
                    </span>
                    {step.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted">{step.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </section>

        <section
          aria-label="Partners"
          className="flex flex-wrap items-center gap-6 rounded-lg border border-border bg-surface p-6"
        >
          <Image
            src="/logos/attijariwafa-fondation.svg"
            alt="Fondation Attijariwafa bank"
            width={180}
            height={48}
            className="h-9 w-auto object-contain"
          />
          <Image
            src="/logos/inzaj.svg"
            alt="INZAJ"
            width={140}
            height={48}
            className="h-9 w-auto object-contain"
          />
          <Image
            src="/logos/icamp.svg"
            alt="iCamp"
            width={140}
            height={48}
            className="h-9 w-auto object-contain"
          />
        </section>
      </main>
    </div>
  );
}
