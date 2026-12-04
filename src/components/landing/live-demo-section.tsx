"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  Flag,
  Info,
  Loader2,
  OctagonAlert,
  PhoneCall,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { type FormEvent, type ReactElement, useState } from "react";
import { Magnetic } from "@/components/motion/magnetic";
import { Reveal } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { analyzeMock } from "@/lib/ai/mock";
import type { AiLocale, AnalysisResult } from "@/lib/ai/schemas";
import { cn } from "@/lib/utils";

const MAX_LENGTH = 600;

interface DemoVerdictState {
  riskScore: number;
  riskLevel: "safe" | "suspicious" | "dangerous";
  scamType: string;
  whatTheyWant?: string;
  redFlags: Array<{ label: string; explanation?: string }>;
  recommendedReflex?: AnalysisResult["recommendedReflex"];
  source: "ai" | "heuristics" | "offline_mock";
  fallback: boolean;
  maskedItems: string[];
}

interface ApiAnalyzeResponse extends AnalysisResult {
  source: "ai" | "heuristics";
  fallback: boolean;
  maskedItems?: string[];
}

export function LiveDemoSection(): ReactElement {
  const t = useTranslations("demo");
  const tBrand = useTranslations("brand");
  const tReflex = useTranslations("reflex");
  const locale = useLocale() as AiLocale;
  const prefersReducedMotion = useReducedMotion();

  const initialExample = t("examples.otp.text");
  const [message, setMessage] = useState<string>(initialExample);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [result, setResult] = useState<DemoVerdictState>(() => {
    const mock = analyzeMock(initialExample);
    return {
      riskScore: mock.riskScore,
      riskLevel: mock.riskLevel,
      scamType: mock.scamType,
      redFlags: mock.redFlags.map((flagKey) => ({
        label: t(`redFlags.${flagKey}`),
      })),
      source: "offline_mock",
      fallback: false,
      maskedItems: [],
    };
  });

  async function runAnalysis(targetText: string): Promise<void> {
    const trimmed = targetText.trim();
    if (trimmed.length < 3) {
      const mock = analyzeMock(trimmed);
      setResult({
        riskScore: mock.riskScore,
        riskLevel: mock.riskLevel,
        scamType: mock.scamType,
        redFlags: [],
        source: "offline_mock",
        fallback: true,
        maskedItems: [],
      });
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          channel: "SMS",
          locale,
        }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = (await res.json()) as ApiAnalyzeResponse;
      setResult({
        riskScore: data.riskScore,
        riskLevel: data.riskLevel,
        scamType: data.scamType,
        whatTheyWant: data.whatTheyWant,
        redFlags: data.redFlags,
        recommendedReflex: data.recommendedReflex,
        source: data.source,
        fallback: data.fallback,
        maskedItems: data.maskedItems ?? [],
      });
    } catch {
      const mock = analyzeMock(trimmed);
      setResult({
        riskScore: mock.riskScore,
        riskLevel: mock.riskLevel,
        scamType: mock.scamType,
        redFlags: mock.redFlags.map((flagKey) => ({
          label: t(`redFlags.${flagKey}`),
        })),
        source: "offline_mock",
        fallback: true,
        maskedItems: [],
      });
    } finally {
      setIsLoading(false);
    }
  }

  function handleAnalyze(e: FormEvent): void {
    e.preventDefault();
    void runAnalysis(message);
  }

  function selectExample(text: string): void {
    setMessage(text);
    void runAnalysis(text);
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

  const stopAction =
    result.recommendedReflex?.find((s) => s.phase === "STOP")?.action ??
    tReflex("stopDesc");
  const verifyAction =
    result.recommendedReflex?.find((s) => s.phase === "VERIFY")?.action ??
    tReflex("verifyDesc");
  const reportAction =
    result.recommendedReflex?.find((s) => s.phase === "REPORT")?.action ??
    tReflex("reportDesc");

  const scamTypeLabel = t.has(`scamTypes.${result.scamType}`)
    ? t(`scamTypes.${result.scamType}`)
    : result.scamType;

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
                  <Label
                    htmlFor="demo-message-input"
                    className="text-sm font-medium"
                  >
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
                        disabled={isLoading}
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
                    disabled={isLoading || message.trim().length < 3}
                    className="brand-gradient min-h-[44px] w-full rounded-md px-6 font-semibold text-white shadow-sm hover:brightness-105 sm:w-auto"
                  >
                    {isLoading ? (
                      <Loader2
                        className="me-2 size-4 animate-spin"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    ) : (
                      <ScanSearch
                        className="me-2 size-4"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    )}
                    {isLoading ? t("analyzingButton") : t("analyzeButton")}
                  </Button>
                </Magnetic>
              </form>
            </CardContent>
          </Card>

          <Card
            aria-live="polite"
            className="rounded-xl border-border bg-card shadow-md lg:col-span-6"
          >
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <CardTitle className="font-heading text-lg font-semibold">
                  {t("resultTitle")}
                </CardTitle>
                <Badge
                  variant="outline"
                  className="border-border bg-surface text-[11px] font-medium text-muted"
                >
                  <Sparkles
                    className="me-1 size-3 text-info"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  {result.source === "ai" ? t("sourceAi") : t("sourceHeuristics")}
                </Badge>
              </div>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold",
                  riskConfig.badgeClass,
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

            <CardContent className="space-y-5">
              {result.fallback && (
                <div className="flex items-start gap-2 rounded-md border border-suspicious/40 bg-suspicious-soft p-2.5 text-xs text-text">
                  <Info
                    className="mt-0.5 size-3.5 shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>
                    {result.source === "offline_mock"
                      ? t("offlineNotice")
                      : t("heuristicsNotice")}
                  </span>
                </div>
              )}

              {result.maskedItems.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-info/30 bg-info-soft p-2.5 text-xs text-text">
                  <ShieldCheck
                    className="size-3.5 shrink-0 text-info"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span className="font-medium">{t("redactedNotice")}</span>
                  <span className="text-muted">
                    {result.maskedItems.join(", ")}
                  </span>
                </div>
              )}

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

                <div className="flex-1 space-y-1.5 text-center sm:text-start">
                  <p className="text-xs font-semibold text-muted uppercase">
                    {t("scoreLabel")}
                  </p>
                  <p className="font-heading text-lg font-bold text-text">
                    {scamTypeLabel}
                  </p>
                  {result.whatTheyWant && (
                    <p className="text-xs text-muted">
                      <span className="font-semibold text-text">
                        {t("whatTheyWantLabel")}:{" "}
                      </span>
                      {result.whatTheyWant}
                    </p>
                  )}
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
                  <ul className="space-y-2">
                    {result.redFlags.map((flag, idx) => (
                      <li
                        key={`${flag.label}-${idx}`}
                        className="rounded-lg border border-dangerous/25 bg-dangerous-soft px-3 py-2 text-xs"
                      >
                        <div className="flex items-center gap-1.5 font-semibold text-dangerous">
                          <AlertTriangle
                            className="size-3.5 shrink-0"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                          <span>{flag.label}</span>
                        </div>
                        {flag.explanation && (
                          <p className="mt-1 text-text/85">{flag.explanation}</p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-dangerous/30 bg-dangerous-soft p-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-dangerous">
                    <OctagonAlert
                      className="size-4"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>{tReflex("stop")}</span>
                  </div>
                  <p className="mt-1 text-xs text-text/85">{stopAction}</p>
                </div>

                <div className="rounded-lg border border-suspicious/40 bg-suspicious-soft p-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-text">
                    <PhoneCall
                      className="size-4"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>{tReflex("verify")}</span>
                  </div>
                  <p className="mt-1 text-xs text-text/85">{verifyAction}</p>
                </div>

                <div className="rounded-lg border border-safe/30 bg-safe-soft p-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-safe">
                    <Flag
                      className="size-4"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>{tReflex("report")}</span>
                  </div>
                  <p className="mt-1 text-xs text-text/85">{reportAction}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
