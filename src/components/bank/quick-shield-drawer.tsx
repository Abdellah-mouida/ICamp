"use client";

import { Info, Loader2, ScanSearch, Shield, ShieldAlert } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { type FormEvent, type ReactElement, useState } from "react";
import { toast } from "sonner";
import { MandatoryNotices } from "@/components/shared/mandatory-notices";
import { ReflexPanel } from "@/components/shield/reflex-panel";
import { RiskGauge } from "@/components/shield/risk-gauge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import type { AnalysisResult, UnifiedRiskLevel } from "@/lib/ai/schemas";

interface QuickShieldDrawerProps {
  officialContactUrl: string;
}

interface AnalyzeApiResponse extends AnalysisResult {
  source: "ai" | "heuristics";
  fallback: boolean;
}

function toUnified(level: AnalysisResult["riskLevel"]): UnifiedRiskLevel {
  if (level === "dangerous") return "DANGEROUS";
  if (level === "suspicious") return "SUSPICIOUS";
  return "SAFE";
}

export function QuickShieldDrawer({
  officialContactUrl,
}: QuickShieldDrawerProps): ReactElement {
  const t = useTranslations("bank.quickShield");
  const tDemo = useTranslations("demo");
  const locale = useLocale() as "fr" | "en" | "ar";

  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalyzeApiResponse | null>(null);

  async function handleAnalyze(e: FormEvent): Promise<void> {
    e.preventDefault();
    const trimmed = text.trim();
    if (trimmed.length < 3) {
      toast.error(t("tooShort"));
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          channel: "SMS",
          locale,
        }),
      });

      const payload = (await response.json()) as
        | AnalyzeApiResponse
        | { error?: string };

      if (!response.ok || !("riskScore" in payload)) {
        toast.error(
          "error" in payload && payload.error ? payload.error : t("error"),
        );
        return;
      }

      setResult(payload);
    } catch {
      toast.error(t("error"));
    } finally {
      setLoading(false);
    }
  }

  const unifiedLevel = result ? toUnified(result.riskLevel) : "SAFE";

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          type="button"
          className="brand-gradient fixed end-4 bottom-20 z-40 min-h-[48px] rounded-full px-4 font-semibold text-white shadow-brand transition-transform hover:scale-[1.03] lg:end-6 lg:bottom-6"
          aria-label={t("triggerAria")}
        >
          <Shield className="me-2 size-5" strokeWidth={1.75} aria-hidden="true" />
          <span>{t("triggerLabel")}</span>
        </Button>
      </SheetTrigger>

      <SheetContent
        side="right"
        className="w-[92vw] max-w-lg overflow-y-auto bg-surface p-6"
      >
        <SheetHeader className="text-start">
          <SheetTitle className="flex items-center gap-2 font-heading text-xl font-bold">
            <ShieldAlert
              className="size-5 text-primary"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>{t("title")}</span>
          </SheetTitle>
          <SheetDescription>{t("subtitle")}</SheetDescription>
        </SheetHeader>

        <form onSubmit={handleAnalyze} className="mt-5 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="quick-shield-input">{t("inputLabel")}</Label>
            <Textarea
              id="quick-shield-input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={2500}
              rows={4}
              placeholder={t("placeholder")}
              className="resize-none rounded-2xl border-border bg-card text-text"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="brand-gradient min-h-[44px] w-full rounded-xl font-semibold text-white"
          >
            {loading ? (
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
            <span>{loading ? t("analyzing") : t("analyzeButton")}</span>
          </Button>
        </form>

        {result ? (
          <div className="mt-6 space-y-4">
            {result.fallback ? (
              <div className="flex items-start gap-2 rounded-xl border border-info/30 bg-info-soft p-3 text-xs text-text">
                <Info
                  className="mt-0.5 size-4 shrink-0 text-info"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>{t("fallbackNotice")}</span>
              </div>
            ) : null}

            <RiskGauge
              score={result.riskScore}
              level={unifiedLevel}
              levelLabel={tDemo(`riskLevels.${unifiedLevel}`)}
              scoreLabel={tDemo("scoreLabel")}
              subtitle={result.whatTheyWant}
            />

            {result.redFlags.length > 0 ? (
              <div className="space-y-2 rounded-2xl border border-border bg-card p-3.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  {tDemo("redFlagsTitle")}
                </p>
                <ul className="space-y-1.5 text-xs text-text">
                  {result.redFlags.map((flag, idx) => (
                    <li key={`${flag.label}-${idx}`}>
                      <span className="font-semibold text-dangerous">
                        • {flag.label}:{" "}
                      </span>
                      <span className="text-muted">{flag.explanation}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <ReflexPanel
              steps={result.recommendedReflex}
              officialContactUrl={officialContactUrl}
            />

            <MandatoryNotices />
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
