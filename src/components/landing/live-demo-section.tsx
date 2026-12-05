"use client";

import { useReducedMotion } from "framer-motion";
import { Info, Loader2, RotateCcw, ScanSearch, ShieldCheck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { type FormEvent, type ReactElement, useEffect, useState } from "react";
import { Reveal } from "@/components/motion/reveal";
import { ClueChip } from "@/components/shared/clue-chip";
import { MandatoryNotices } from "@/components/shared/mandatory-notices";
import { PhoneFrame } from "@/components/shared/phone-frame";
import {
  TrafficLight,
  type TrafficLightState,
} from "@/components/shared/traffic-light";
import { ReflexPanel } from "@/components/shield/reflex-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { analyzeMock } from "@/lib/ai/mock";
import type { AiLocale, AnalysisResult } from "@/lib/ai/schemas";

const MAX_LENGTH = 600;

interface DemoVerdictState {
  riskScore: number;
  riskLevel: TrafficLightState;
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

function toUnifiedLevel(
  level: "safe" | "suspicious" | "dangerous",
): TrafficLightState {
  if (level === "dangerous") return "DANGEROUS";
  if (level === "suspicious") return "SUSPICIOUS";
  return "SAFE";
}

export function LiveDemoSection(): ReactElement {
  const t = useTranslations("demo");
  const tBrand = useTranslations("brand");
  const locale = useLocale() as AiLocale;
  const prefersReducedMotion = useReducedMotion();

  const defaultSms = t("examples.phishing.text");
  const [message, setMessage] = useState<string>(defaultSms);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [revealedSteps, setRevealedSteps] = useState<number>(
    prefersReducedMotion ? 3 : 0,
  );
  const [replaySeed, setReplaySeed] = useState<number>(0);

  const [result, setResult] = useState<DemoVerdictState>(() => {
    const mock = analyzeMock(defaultSms);
    return {
      riskScore: mock.riskScore,
      riskLevel: toUnifiedLevel(mock.riskLevel),
      scamType: mock.scamType,
      redFlags: mock.redFlags.map((flagKey) => ({
        label: t(`redFlags.${flagKey}`),
      })),
      source: "offline_mock",
      fallback: false,
      maskedItems: [],
    };
  });

  const effectiveRevealedSteps = prefersReducedMotion ? 3 : revealedSteps;

  useEffect(() => {
    if (prefersReducedMotion) return;
    const t0 = window.setTimeout(() => setRevealedSteps(0), 0);
    const t1 = window.setTimeout(() => setRevealedSteps(1), 350);
    const t2 = window.setTimeout(() => setRevealedSteps(2), 950);
    const t3 = window.setTimeout(() => setRevealedSteps(3), 1550);
    return () => {
      window.clearTimeout(t0);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [prefersReducedMotion, replaySeed]);

  async function runAnalysis(targetText: string): Promise<void> {
    const trimmed = targetText.trim();
    if (trimmed.length < 3) return;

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
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as ApiAnalyzeResponse;
      setResult({
        riskScore: data.riskScore,
        riskLevel: toUnifiedLevel(data.riskLevel),
        scamType: data.scamType,
        whatTheyWant: data.whatTheyWant,
        redFlags: data.redFlags,
        recommendedReflex: data.recommendedReflex,
        source: data.source,
        fallback: data.fallback,
        maskedItems: data.maskedItems ?? [],
      });
      setRevealedSteps(3);
    } catch {
      const mock = analyzeMock(trimmed);
      setResult({
        riskScore: mock.riskScore,
        riskLevel: toUnifiedLevel(mock.riskLevel),
        scamType: mock.scamType,
        redFlags: mock.redFlags.map((flagKey) => ({
          label: t(`redFlags.${flagKey}`),
        })),
        source: "offline_mock",
        fallback: true,
        maskedItems: [],
      });
      setRevealedSteps(3);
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

  const stepClues: Array<{ label: string; severity: "medium" | "high" }> = [
    { label: t("clues.urgency"), severity: "medium" },
    { label: t("clues.threat"), severity: "high" },
    { label: t("clues.unofficialLink"), severity: "high" },
  ];

  const isStepSequenceDone = effectiveRevealedSteps >= 3;
  const activeLight: TrafficLightState = isStepSequenceDone
    ? result.riskLevel
    : effectiveRevealedSteps >= 1
      ? "SUSPICIOUS"
      : "SAFE";

  const trafficLabels = {
    safe: t("riskLevels.safe"),
    suspicious: t("riskLevels.suspicious"),
    dangerous: t("riskLevels.dangerous"),
  };

  return (
    <section id="demo" className="py-16 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl space-y-3">
            <Badge
              variant="outline"
              className="border-border bg-surface text-xs font-semibold text-muted"
            >
              {t("eyebrow")}
            </Badge>
            <h2 className="font-heading text-3xl font-bold tracking-tight text-text sm:text-4xl">
              {t("titleLead")}{" "}
              <span className="text-brand">{t("titleAccent")}</span>
            </h2>
            <p className="text-base text-muted sm:text-lg">{t("subtitle")}</p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setMessage(defaultSms);
              setReplaySeed((s) => s + 1);
            }}
            className="min-h-[44px] rounded-xl border-border bg-surface text-sm font-semibold text-text"
          >
            <RotateCcw className="me-2 size-4" strokeWidth={1.75} aria-hidden="true" />
            {t("replaySteps")}
          </Button>
        </Reveal>

        <div className="mt-12 grid items-start gap-10 lg:grid-cols-12">
          <div className="flex flex-col items-center gap-4 lg:col-span-5">
            <PhoneFrame title="SMS · Banque Démo" badgeText={tBrand("demoBadge")}>
              <div className="space-y-4">
                <div className="rounded-2xl border border-border bg-card p-3.5 text-sm leading-relaxed text-text shadow-sm">
                  {message}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-muted">
                    <span>{t("redFlagsTitle")}</span>
                    <span>
                      {t("stepIndicator", {
                        step: Math.min(3, effectiveRevealedSteps),
                      })}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {stepClues.slice(0, effectiveRevealedSteps).map((clue) => (
                      <ClueChip
                        key={clue.label}
                        label={clue.label}
                        severity={clue.severity}
                      />
                    ))}
                  </div>
                </div>

                <TrafficLight
                  state={activeLight}
                  labels={trafficLabels}
                  size="sm"
                />
              </div>
            </PhoneFrame>
          </div>

          <div className="space-y-5 lg:col-span-7">
            <Card className="rounded-2xl border-border bg-card shadow-sm">
              <CardContent className="space-y-4 p-6">
                <div className="flex items-start gap-2.5 rounded-xl border border-brand-teal/30 bg-brand-teal-soft p-3 text-xs text-brand-teal">
                  <Info
                    className="mt-0.5 size-4 shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>{t("mockNotice")}</span>
                </div>

                <form onSubmit={handleAnalyze} className="space-y-4">
                  <div className="space-y-2">
                    <Label
                      htmlFor="demo-message-input"
                      className="text-sm font-semibold text-text"
                    >
                      {t("inputLabel")}
                    </Label>
                    <Textarea
                      id="demo-message-input"
                      value={message}
                      maxLength={MAX_LENGTH}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={t("inputPlaceholder")}
                      rows={3}
                      className="resize-none rounded-xl border-border bg-surface text-base text-text placeholder:text-muted"
                    />
                    <div className="flex items-center justify-between text-xs text-muted">
                      <span className="inline-flex items-center gap-1">
                        <ShieldCheck
                          className="size-3.5 text-brand-teal"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        {result.source === "ai"
                          ? t("sourceAi")
                          : t("sourceHeuristics")}
                      </span>
                      <span className="tabular-nums">
                        {t("charCount", { count: message.length })}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-muted">
                      {t("examplesLabel")}
                    </span>
                    {(["phishing", "otp", "safe"] as const).map((exKey) => (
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

                  <Button
                    type="submit"
                    disabled={isLoading || message.trim().length < 3}
                    className="brand-gradient min-h-[44px] rounded-xl px-6 font-semibold text-white shadow-sm hover:brightness-105"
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
                </form>

                {result.fallback && (
                  <p className="rounded-xl border border-suspicious/40 bg-suspicious-soft p-2.5 text-xs text-text">
                    {result.source === "offline_mock"
                      ? t("offlineNotice")
                      : t("heuristicsNotice")}
                  </p>
                )}

                {result.maskedItems.length > 0 && (
                  <p className="rounded-xl border border-brand-teal/30 bg-brand-teal-soft p-2.5 text-xs text-brand-teal">
                    {t("redactedNotice")} {result.maskedItems.join(", ")}
                  </p>
                )}
              </CardContent>
            </Card>

            <ReflexPanel steps={result.recommendedReflex} showMandatoryNotices />
            <MandatoryNotices />
          </div>
        </div>
      </div>
    </section>
  );
}
