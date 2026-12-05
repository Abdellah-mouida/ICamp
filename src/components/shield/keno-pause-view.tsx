"use client";

import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flag,
  HelpCircle,
  Loader2,
  PauseCircle,
  RotateCcw,
  ScanFace,
  ShieldCheck,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { type ReactElement, useEffect, useState } from "react";
import { toast } from "sonner";
import { MandatoryNotices } from "@/components/shared/mandatory-notices";
import { PauseCard } from "@/components/shared/pause-card";
import { TrafficLight } from "@/components/shared/traffic-light";
import { ReflexPanel } from "@/components/shield/reflex-panel";
import { StepUpModal } from "@/components/shield/step-up-modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { PauseResult } from "@/lib/ai/schemas";
import { cn } from "@/lib/utils";

interface PauseApiResponse extends PauseResult {
  pauseSeconds?: number;
  signals?: string[];
  source: "ai" | "heuristics" | "fixture";
  fallback: boolean;
  checkId?: string;
}

interface KenoPauseViewProps {
  officialContactUrl: string;
  enrolledDeviceHash?: string | null;
}

type TriggerFlags = {
  newBeneficiary: boolean;
  unusualAmount: boolean;
  unusualHour: boolean;
  someoneCalledMe: boolean;
  newDevice: boolean;
  toldToHurry: boolean;
  askedToKeepSecret: boolean;
  askedForCode: boolean;
};

export function KenoPauseView({
  officialContactUrl,
  enrolledDeviceHash = null,
}: KenoPauseViewProps): ReactElement {
  const t = useTranslations("kenoPausePage");
  const tDemo = useTranslations("demo");
  const locale = useLocale() as "fr" | "en" | "ar";

  const [beneficiaryName, setBeneficiaryName] = useState("Compte Sûr (Démo)");
  const [amountInput, setAmountInput] = useState("4800");
  const [flags, setFlags] = useState<TriggerFlags>({
    newBeneficiary: true,
    unusualAmount: true,
    unusualHour: false,
    someoneCalledMe: true,
    newDevice: false,
    toldToHurry: true,
    askedToKeepSecret: false,
    askedForCode: false,
  });

  const [loading, setLoading] = useState(false);
  const [pauseResult, setPauseResult] = useState<PauseApiResponse | null>(null);
  const [countdownLeft, setCountdownLeft] = useState(0);
  const [pauseStartedAt, setPauseStartedAt] = useState<number>(0);
  const [stepUpOpen, setStepUpOpen] = useState(false);
  const [decisionLog, setDecisionLog] = useState<{
    decision: string;
    elapsedMs: number;
  } | null>(null);

  useEffect(() => {
    if (!pauseResult || countdownLeft <= 0) return;
    const timer = window.setInterval(() => {
      setCountdownLeft((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [pauseResult, countdownLeft]);

  const trafficLabels = {
    safe: tDemo("riskLevels.safe"),
    suspicious: tDemo("riskLevels.suspicious"),
    dangerous: tDemo("riskLevels.dangerous"),
  };

  function applyPreset(preset: "safe" | "suspicious" | "dangerous"): void {
    setPauseResult(null);
    setDecisionLog(null);
    if (preset === "safe") {
      setBeneficiaryName("Université Al Akhawayn (Démo)");
      setAmountInput("350");
      setFlags({
        newBeneficiary: false,
        unusualAmount: false,
        unusualHour: false,
        someoneCalledMe: false,
        newDevice: false,
        toldToHurry: false,
        askedToKeepSecret: false,
        askedForCode: false,
      });
    } else if (preset === "suspicious") {
      setBeneficiaryName("Vendeur Annonce (Démo)");
      setAmountInput("3200");
      setFlags({
        newBeneficiary: true,
        unusualAmount: true,
        unusualHour: false,
        someoneCalledMe: false,
        newDevice: false,
        toldToHurry: true,
        askedToKeepSecret: false,
        askedForCode: false,
      });
    } else {
      setBeneficiaryName("Compte de sécurité (Démo)");
      setAmountInput("6500");
      setFlags({
        newBeneficiary: true,
        unusualAmount: true,
        unusualHour: true,
        someoneCalledMe: true,
        newDevice: true,
        toldToHurry: true,
        askedToKeepSecret: true,
        askedForCode: true,
      });
    }
  }

  async function handleRunPause(): Promise<void> {
    const amount = Number.parseFloat(amountInput);
    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error("Invalid amount");
      return;
    }

    setLoading(true);
    setDecisionLog(null);
    try {
      const res = await fetch("/api/ai/pause", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount,
          beneficiaryName: beneficiaryName.trim() || "Bénéficiaire Démo",
          isNewBeneficiary: flags.newBeneficiary,
          locale,
          context: flags,
        }),
      });
      const payload = (await res.json()) as PauseApiResponse | { error?: string };
      if (!res.ok || !("verdict" in payload)) {
        toast.error("error" in payload && payload.error ? payload.error : "Pause check error");
        return;
      }

      setPauseResult(payload);
      const waitSeconds =
        payload.verdict === "DANGEROUS"
          ? Math.max(60, payload.coolingOffSeconds)
          : payload.verdict === "SUSPICIOUS"
            ? Math.max(12, payload.coolingOffSeconds)
            : 0;
      setCountdownLeft(waitSeconds);
      setPauseStartedAt(Date.now());
    } catch {
      toast.error("Pause check error");
    } finally {
      setLoading(false);
    }
  }

  async function recordDecision(
    decision: "CANCELLED" | "VERIFIED_FIRST" | "REPORTED" | "PROCEEDED",
  ): Promise<void> {
    const elapsedMs = pauseStartedAt > 0 ? Date.now() - pauseStartedAt : 0;
    const amount = Number.parseFloat(amountInput) || 1000;

    if (decision === "REPORTED") {
      try {
        await fetch("/api/reports", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            note: `[Keno Pause] ${beneficiaryName} (${amount} MAD) — ${pauseResult?.reasons.join("; ") ?? ""}`,
          }),
        });
      } catch {
        // Non-blocking demo log
      }
    }

    try {
      await fetch("/api/ai/pause", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount,
          beneficiaryName: beneficiaryName.trim() || "Bénéficiaire Démo",
          isNewBeneficiary: flags.newBeneficiary,
          locale,
          context: flags,
          userDecision: decision,
          decisionAfterMs: elapsedMs,
        }),
      });
    } catch {
      // Non-blocking demo log
    }

    setPauseResult(null);
    setDecisionLog({ decision, elapsedMs });
    toast.success(t("outcomeTitle"));
  }

  const triggerKeys: Array<keyof TriggerFlags> = [
    "newBeneficiary",
    "unusualAmount",
    "unusualHour",
    "someoneCalledMe",
    "newDevice",
    "toldToHurry",
    "askedToKeepSecret",
    "askedForCode",
  ];

  const reflectionQuestions = t.raw("reflectionQuestions") as string[];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge
          variant="outline"
          className="border-[var(--keno-yellow)]/50 bg-[var(--keno-yellow-soft)] text-xs font-semibold text-text"
        >
          <PauseCircle className="me-1.5 size-3.5 text-[var(--keno-yellow-ink)]" strokeWidth={1.75} aria-hidden="true" />
          {t("eyebrow")}
        </Badge>
        <h1 className="font-heading text-2xl font-extrabold tracking-tight text-text sm:text-3xl">
          {t("title")}
        </h1>
        <p className="max-w-3xl text-sm text-muted">{t("subtitle")}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="rounded-3xl border-border bg-card shadow-sm lg:col-span-6">
          <CardHeader className="space-y-3 pb-3">
            <CardTitle className="font-heading text-base font-bold text-text">
              {t("presetsTitle")}
            </CardTitle>
            <div className="flex flex-wrap gap-2">
              {(["safe", "suspicious", "dangerous"] as const).map((preset) => (
                <Button
                  key={preset}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => applyPreset(preset)}
                  className="min-h-[38px] rounded-full border-border bg-surface text-xs font-semibold text-text"
                >
                  {t(`presets.${preset}`)}
                </Button>
              ))}
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="pause-beneficiary">{t("beneficiaryLabel")}</Label>
                <Input
                  id="pause-beneficiary"
                  value={beneficiaryName}
                  onChange={(e) => setBeneficiaryName(e.target.value)}
                  className="min-h-[44px] rounded-xl border-border bg-surface text-text"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pause-amount">{t("amountLabel")}</Label>
                <Input
                  id="pause-amount"
                  type="number"
                  min={1}
                  max={1000000}
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="min-h-[44px] rounded-xl border-border bg-surface font-mono text-text"
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">
                {t("triggersTitle")}
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {triggerKeys.map((key) => (
                  <div
                    key={key}
                    className="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface px-3 py-2.5"
                  >
                    <Label
                      htmlFor={`pause-flag-${key}`}
                      className="cursor-pointer text-xs font-medium text-text"
                    >
                      {t(`triggers.${key}`)}
                    </Label>
                    <Switch
                      id={`pause-flag-${key}`}
                      checked={flags[key]}
                      onCheckedChange={(checked) =>
                        setFlags((prev) => ({ ...prev, [key]: checked }))
                      }
                    />
                  </div>
                ))}
              </div>
            </div>

            <Button
              type="button"
              disabled={loading}
              onClick={() => void handleRunPause()}
              className="brand-gradient min-h-[48px] w-full rounded-xl font-semibold text-white shadow-brand"
            >
              {loading ? (
                <Loader2 className="me-2 size-4 animate-spin" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <PauseCircle className="me-2 size-4" strokeWidth={1.75} aria-hidden="true" />
              )}
              <span>{loading ? t("analyzing") : t("triggerButton")}</span>
            </Button>
          </CardContent>
        </Card>

        <Card className="rounded-3xl border-border bg-card shadow-sm lg:col-span-6">
          <CardContent className="flex h-full flex-col justify-between gap-5 p-6">
            {decisionLog ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3 rounded-2xl border border-safe/35 bg-safe-soft p-4">
                  <CheckCircle2 className="size-6 shrink-0 text-safe" strokeWidth={1.75} aria-hidden="true" />
                  <div>
                    <h2 className="font-heading text-base font-bold text-text">
                      {t("outcomeTitle")}
                    </h2>
                    <p className="text-xs text-muted">
                      {t("outcomeDesc", {
                        decision: decisionLog.decision,
                        ms: decisionLog.elapsedMs,
                      })}
                    </p>
                  </div>
                </div>
                <MandatoryNotices />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDecisionLog(null)}
                  className="min-h-[44px] rounded-xl border-border bg-surface text-text"
                >
                  <RotateCcw className="me-2 size-4" strokeWidth={1.75} aria-hidden="true" />
                  {t("resetButton")}
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-2xl border border-border bg-surface p-5 text-center">
                  <span className="mx-auto inline-flex size-12 items-center justify-center rounded-full bg-[var(--keno-yellow-soft)] text-[var(--keno-yellow-ink)]">
                    <Clock className="size-6" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <p className="mt-3 font-heading text-base font-bold text-text">
                    {t("eyebrow")}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {t("subtitle")}
                  </p>
                </div>
                <MandatoryNotices />
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Dimmed + Blurred Keno Pause Overlay when active */}
      {pauseResult ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-bg/80 p-4 backdrop-blur-md"
        >
          <div className="max-h-[92vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <TrafficLight
              state={pauseResult.verdict}
              labels={trafficLabels}
              size="sm"
            />

            <PauseCard
              riskLevel={pauseResult.verdict}
              riskLabel={
                pauseResult.verdict === "DANGEROUS"
                  ? trafficLabels.dangerous
                  : pauseResult.verdict === "SUSPICIOUS"
                    ? trafficLabels.suspicious
                    : trafficLabels.safe
              }
              title={`${beneficiaryName} · ${amountInput} MAD`}
              summary={pauseResult.reasons[0] ?? t("subtitle")}
              countdownSeconds={countdownLeft}
              clues={pauseResult.reasons}
            />

            {pauseResult.verdict === "SUSPICIOUS" ? (
              <div className="space-y-2 rounded-2xl border border-suspicious/35 bg-suspicious-soft p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-suspicious">
                  <HelpCircle className="size-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>{t("reflectionTitle")}</span>
                </div>
                <ul className="list-disc space-y-1 ps-5 text-xs text-text">
                  {reflectionQuestions.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            <ReflexPanel
              steps={pauseResult.reflexSteps}
              officialContactUrl={officialContactUrl}
            />

            {(pauseResult.verdict === "DANGEROUS" || flags.newDevice) && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setStepUpOpen(true)}
                className="min-h-[44px] w-full rounded-xl border-brand/40 bg-brand-soft text-xs font-semibold text-brand"
              >
                <ScanFace className="me-2 size-4" strokeWidth={1.75} aria-hidden="true" />
                {t("actions.stepUp")}
              </Button>
            )}

            <div className="grid gap-2 sm:grid-cols-2">
              <Button
                type="button"
                onClick={() => void recordDecision("CANCELLED")}
                className="brand-gradient min-h-[44px] rounded-xl font-semibold text-white"
              >
                <ShieldCheck className="me-1.5 size-4" strokeWidth={1.75} aria-hidden="true" />
                {t("actions.cancel")}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => void recordDecision("VERIFIED_FIRST")}
                className="min-h-[44px] rounded-xl border-border bg-surface text-text"
              >
                <ExternalLink className="me-1.5 size-4" strokeWidth={1.75} aria-hidden="true" />
                {t("actions.verify")}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => void recordDecision("REPORTED")}
                className="min-h-[44px] rounded-xl border-dangerous/35 bg-dangerous-soft text-dangerous"
              >
                <Flag className="me-1.5 size-4" strokeWidth={1.75} aria-hidden="true" />
                {t("actions.report")}
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={pauseResult.verdict === "DANGEROUS" && countdownLeft > 0}
                onClick={() => void recordDecision("PROCEEDED")}
                className={cn(
                  "min-h-[44px] rounded-xl text-xs font-semibold",
                  pauseResult.verdict === "DANGEROUS" && countdownLeft > 0
                    ? "text-muted opacity-60"
                    : "text-text hover:bg-surface",
                )}
              >
                <AlertTriangle className="me-1.5 size-4" strokeWidth={1.75} aria-hidden="true" />
                {pauseResult.verdict === "DANGEROUS" && countdownLeft > 0
                  ? t("actions.proceedWait", { seconds: countdownLeft })
                  : t("actions.proceed")}
              </Button>
            </div>

            <MandatoryNotices />
          </div>
        </div>
      ) : null}

      <StepUpModal
        open={stepUpOpen}
        onOpenChange={setStepUpOpen}
        enrolledDeviceHash={enrolledDeviceHash}
        suspiciousBehaviorCount={
          Object.values(flags).filter(Boolean).length
        }
        onComplete={(res) => {
          toast.info(`Step-up: ${res.outcome}`);
        }}
      />
    </div>
  );
}
