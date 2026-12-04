"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  Flag,
  Info,
  OctagonAlert,
  PhoneCall,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { type FormEvent, type ReactElement, useState } from "react";
import { Magnetic } from "@/components/motion/magnetic";
import { Reveal } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { analyzeMock, type MockAnalysisResult } from "@/lib/ai/mock";
import { cn } from "@/lib/utils";

const MAX_LENGTH = 600;

export function LiveDemoSection(): ReactElement {
  const t = useTranslations("demo");
  const tBrand = useTranslations("brand");
  const tReflex = useTranslations("reflex");
  const prefersReducedMotion = useReducedMotion();

  const initialExample = t("examples.otp.text");
  const [message, setMessage] = useState<string>(initialExample);
  const [result, setResult] = useState<MockAnalysisResult>(() =>
    analyzeMock(initialExample)
  );

  function handleAnalyze(e: FormEvent): void {
    e.preventDefault();
    setResult(analyzeMock(message));
  }

  function selectExample(text: string): void {
    setMessage(text);
    setResult(analyzeMock(text));
  }

  const riskConfig = {
    safe: {
      icon: ShieldCheck,
      stroke: "var(--safe)",
      badgeClass: "border-safe/30 bg-safe-soft text-safe",
      label: t("riskLevels.safe"),
    },
    suspicious: {
      icon: AlertTriangle,
      stroke: "var(--suspicious)",
      badgeClass: "border-suspicious/40 bg-suspicious-soft text-text",
      label: t("riskLevels.suspicious"),
    },
    dangerous: {
      icon: ShieldAlert,
      stroke: "var(--dangerous)",
      badgeClass: "border-dangerous/30 bg-dangerous-soft text-dangerous",
      label: t("riskLevels.dangerous"),
    },
  }[result.riskLevel];

  const RiskIcon = riskConfig.icon;
  const radius = 54;
  const circumference = Math.PI * radius;
  const dashOffset = circumference * (1 - result.riskScore / 100);

  return (
    <section
      id="demo"
      className="border-y border-border bg-surface py-16 sm:py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className="border-border bg-card text-xs font-semibold text-muted"
              >
                {t("eyebrow")}
              </Badge>
              <Badge
                variant="outline"
                className="border-info/30 bg-info-soft text-xs font-semibold text-text"
              >
                <ShieldCheck
                  className="me-1.5 size-3.5 text-info"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                {tBrand("demoBadge")}
              </Badge>
            </div>
            <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
              {t("title")}
            </h2>
            <p className="text-base text-muted sm:text-lg">{t("subtitle")}</p>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <Card className="rounded-xl border-border bg-card shadow-md lg:col-span-6">
            <CardHeader>
              <div className="flex items-start gap-2.5 rounded-md border border-info/30 bg-info-soft p-3 text-xs text-text">
                <Info
                  className="mt-0.5 size-4 shrink-0 text-info"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>{t("mockNotice")}</span>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAnalyze} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="demo-message-input" className="text-sm font-medium">
                    {t("inputLabel")}
                  </Label>
                  <Textarea
                    id="demo-message-input"
                    value={message}
                    maxLength={MAX_LENGTH}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t("inputPlaceholder")}
                    rows={5}
                    className="resize-none rounded-md border-border bg-surface text-text placeholder:text-muted"
                  />
                  <div className="flex justify-end text-xs text-muted tabular-nums">
                    {t("charCount", { count: message.length })}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted">
                    {t("examplesLabel")}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(["otp", "phishing", "safe"] as const).map((exKey) => (
                      <Button
                        key={exKey}
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => selectExample(t(`examples.${exKey}.text`))}
                        className="min-h-[40px] rounded-full border-border bg-surface text-xs text-text hover:bg-bg"
                      >
                        {t(`examples.${exKey}.label`)}
                      </Button>
                    ))}
                  </div>
                </div>

                <Magnetic className="w-full sm:w-auto">
                  <Button
                    type="submit"
                    className="brand-gradient min-h-[44px] w-full rounded-md px-6 font-semibold text-white shadow-sm hover:brightness-105 sm:w-auto"
                  >
                    <ScanSearch
                      className="me-2 size-4"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    {t("analyzeButton")}
                  </Button>
                </Magnetic>
              </form>
            </CardContent>
          </Card>

          <Card
            aria-live="polite"
            className="rounded-xl border-border bg-card shadow-md lg:col-span-6"
          >
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <CardTitle className="font-heading text-lg font-semibold">
                {t("resultTitle")}
              </CardTitle>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold",
                  riskConfig.badgeClass
                )}
              >
                <RiskIcon
                  className="size-3.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                {riskConfig.label}
              </span>
            </CardHeader>

            <CardContent className="space-y-6">
              <div className="flex flex-col items-center gap-4 rounded-lg border border-border bg-surface p-5 sm:flex-row sm:justify-between">
                <div className="relative flex flex-col items-center">
                  <svg
                    viewBox="0 0 140 84"
                    className="h-24 w-40"
                    aria-label={`${t("scoreLabel")}: ${result.riskScore}/100`}
                  >
                    <path
                      d="M 16 70 A 54 54 0 0 1 124 70"
                      fill="none"
                      stroke="var(--border)"
                      strokeWidth="12"
                      strokeLinecap="round"
                    />
                    <motion.path
                      d="M 16 70 A 54 54 0 0 1 124 70"
                      fill="none"
                      stroke={riskConfig.stroke}
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      initial={false}
                      animate={{ strokeDashoffset: dashOffset }}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
                      }
                    />
                  </svg>
                  <div className="-mt-7 text-center">
                    <span className="font-heading text-3xl font-extrabold tabular-nums text-text">
                      {result.riskScore}
                    </span>
                    <span className="text-xs text-muted">/100</span>
                  </div>
                </div>

                <div className="flex-1 space-y-2 text-center sm:text-start">
                  <p className="text-xs font-semibold text-muted uppercase">
                    {t("scoreLabel")}
                  </p>
                  <p className="font-heading text-lg font-bold text-text">
                    {t(`scamTypes.${result.scamType}`)}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-muted uppercase">
                  {t("redFlagsTitle")}
                </p>
                {result.redFlags.length === 0 ? (
                  <p className="rounded-md border border-border bg-surface p-3 text-xs text-muted">
                    {t("noFlags")}
                  </p>
                ) : (
                  <ul className="flex flex-wrap gap-2">
                    {result.redFlags.map((flag) => (
                      <li
                        key={flag}
                        className="inline-flex items-center gap-1.5 rounded-full border border-dangerous/30 bg-dangerous-soft px-3 py-1 text-xs font-medium text-dangerous"
                      >
                        <AlertTriangle
                          className="size-3.5"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        {t(`redFlags.${flag}`)}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-dangerous/30 bg-dangerous-soft p-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-dangerous">
                    <OctagonAlert className="size-4" strokeWidth={1.75} aria-hidden="true" />
                    <span>{tReflex("stop")}</span>
                  </div>
                  <p className="mt-1 text-xs text-text/85">{tReflex("stopDesc")}</p>
                </div>

                <div className="rounded-lg border border-suspicious/40 bg-suspicious-soft p-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-text">
                    <PhoneCall className="size-4" strokeWidth={1.75} aria-hidden="true" />
                    <span>{tReflex("verify")}</span>
                  </div>
                  <p className="mt-1 text-xs text-text/85">{tReflex("verifyDesc")}</p>
                </div>

                <div className="rounded-lg border border-safe/30 bg-safe-soft p-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-safe">
                    <Flag className="size-4" strokeWidth={1.75} aria-hidden="true" />
                    <span>{tReflex("report")}</span>
                  </div>
                  <p className="mt-1 text-xs text-text/85">{tReflex("reportDesc")}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
