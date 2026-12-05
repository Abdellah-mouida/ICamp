"use client";

import {
  CheckCircle2,
  ExternalLink,
  Flag,
  Link2,
  PauseCircle,
  PhoneCall,
  PhoneOff,
  QrCode,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { type ReactElement, useEffect, useState } from "react";
import { toast } from "sonner";
import { KenoMark } from "@/components/shared/keno-mark";
import { MandatoryNotices } from "@/components/shared/mandatory-notices";
import { PauseCard } from "@/components/shared/pause-card";
import { TrafficLight } from "@/components/shared/traffic-light";
import { ReflexPanel } from "@/components/shield/reflex-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/i18n/navigation";
import { buildHeuristicCallResult } from "@/lib/ai/call-heuristics";
import { analyzeLinkStatic } from "@/lib/ai/link-heuristics";
import { evaluatePauseHeuristics } from "@/lib/ai/heuristics";

type ScenarioType = "call" | "sms_qr" | "pause" | null;

interface DebriefState {
  scenario: Exclude<ScenarioType, null>;
  clues: string[];
  userChoice: string;
}

interface ScenarioDirectorProps {
  officialContactUrl: string;
}

export function ScenarioDirector({
  officialContactUrl,
}: ScenarioDirectorProps): ReactElement {
  const t = useTranslations("bank.scenarioDirector");
  const tDemo = useTranslations("demo");
  const locale = useLocale() as "fr" | "en" | "ar";
  const router = useRouter();

  const [panelOpen, setPanelOpen] = useState(true);
  const [activeScenario, setActiveScenario] = useState<ScenarioType>(null);
  const [debrief, setDebrief] = useState<DebriefState | null>(null);
  const [pauseSecondsLeft, setPauseSecondsLeft] = useState(0);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    if (activeScenario !== "pause" || pauseSecondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setPauseSecondsLeft((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeScenario, pauseSecondsLeft]);

  const trafficLabels = {
    safe: tDemo("riskLevels.safe"),
    suspicious: tDemo("riskLevels.suspicious"),
    dangerous: tDemo("riskLevels.dangerous"),
  };

  function startScenario(kind: Exclude<ScenarioType, null>): void {
    setDebrief(null);
    setActiveScenario(kind);
    if (kind === "pause") {
      setPauseSecondsLeft(12);
    }
  }

  function finishScenario(
    scenario: Exclude<ScenarioType, null>,
    userChoice: string,
    clues: string[],
  ): void {
    setActiveScenario(null);
    setDebrief({ scenario, userChoice, clues });
  }

  async function handleResetDemo(): Promise<void> {
    setResetting(true);
    try {
      await fetch("/api/demo/guest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ persona: "student", action: "reset" }),
      });
      setActiveScenario(null);
      setDebrief(null);
      toast.success(t("resetDemo"));
      router.refresh();
    } catch {
      toast.error("Reset error");
    } finally {
      setResetting(false);
    }
  }

  const callEval = buildHeuristicCallResult(
    "Bonjour, service fraude Banque Démo. Donnez-moi le code OTP reçu par SMS immédiatement.",
    locale,
  );
  const smsSampleText = t("smsSample");
  const qrPayload = t("qrSamplePayload");
  const linkEval = analyzeLinkStatic({
    input: smsSampleText,
    inputType: "link",
    locale,
  });
  const qrEval = analyzeLinkStatic({
    input: qrPayload,
    inputType: "qr",
    locale,
  });
  const pauseEval = evaluatePauseHeuristics({
    amount: 4800,
    beneficiaryName: "Compte Sûr (Démo)",
    isNewBeneficiary: true,
    locale,
    context: {
      someoneCalledMe: true,
      toldToHurry: true,
      askedToKeepSecret: true,
      newBeneficiary: true,
      askedForCode: false,
      unusualAmount: true,
      unusualHour: false,
      newDevice: false,
    },
  });

  return (
    <>
      {/* Floating Mode Test / Scenario Director dock */}
      <aside
        aria-label={t("title")}
        className="fixed end-4 bottom-20 z-30 w-[calc(100vw-2rem)] max-w-xs lg:end-6 lg:bottom-6"
      >
        {panelOpen ? (
          <div className="keno-glass rounded-2xl border border-[var(--keno-yellow)]/45 p-4 shadow-xl">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <KenoMark size="xs" pulse />
                  <span className="font-heading text-xs font-extrabold uppercase tracking-wide text-text">
                    {t("title")}
                  </span>
                  <Badge
                    variant="outline"
                    className="border-[var(--keno-yellow)]/50 bg-[var(--keno-yellow-soft)] px-2 py-0 text-[10px] font-bold text-text"
                  >
                    {t("badge")}
                  </Badge>
                </div>
                <p className="text-[11px] text-muted">{t("subtitle")}</p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label={t("close")}
                onClick={() => setPanelOpen(false)}
                className="size-8 rounded-lg p-0 text-muted hover:text-text"
              >
                <X className="size-4" strokeWidth={1.75} aria-hidden="true" />
              </Button>
            </div>

            <div className="mt-3 space-y-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => startScenario("call")}
                className="min-h-[40px] w-full justify-start gap-2 rounded-xl border-border bg-card/85 text-xs font-semibold text-text hover:border-brand/50"
              >
                <PhoneCall className="size-4 text-dangerous" strokeWidth={1.75} aria-hidden="true" />
                <span>{t("launchCall")}</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => startScenario("sms_qr")}
                className="min-h-[40px] w-full justify-start gap-2 rounded-xl border-border bg-card/85 text-xs font-semibold text-text hover:border-brand/50"
              >
                <QrCode className="size-4 text-suspicious" strokeWidth={1.75} aria-hidden="true" />
                <span>{t("launchSmsQr")}</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => startScenario("pause")}
                className="min-h-[40px] w-full justify-start gap-2 rounded-xl border-[var(--keno-yellow)]/45 bg-[var(--keno-yellow-soft)] text-xs font-semibold text-text hover:brightness-105"
              >
                <PauseCircle className="size-4 text-[var(--keno-yellow-ink)]" strokeWidth={1.75} aria-hidden="true" />
                <span>{t("launchPause")}</span>
              </Button>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={resetting}
                onClick={() => void handleResetDemo()}
                className="h-8 gap-1.5 px-2 text-[11px] font-semibold text-muted hover:text-text"
              >
                <RotateCcw className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>{t("resetDemo")}</span>
              </Button>
              <Sparkles className="size-3.5 text-[var(--keno-yellow-ink)]" aria-hidden="true" />
            </div>
          </div>
        ) : (
          <Button
            type="button"
            onClick={() => setPanelOpen(true)}
            className="keno-glass ms-auto flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--keno-yellow)]/50 px-4 text-xs font-bold text-text shadow-lg"
          >
            <KenoMark size="xs" pulse />
            <span>{t("title")}</span>
            <span className="rounded-full bg-[var(--keno-yellow)] px-2 py-0.5 text-[10px] font-extrabold text-ink">
              {t("badge")}
            </span>
          </Button>
        )}
      </aside>

      {/* Dimmed + Blurred Active Scenario Overlay */}
      {activeScenario ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-bg/80 p-4 backdrop-blur-md"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <Badge
                  variant="outline"
                  className="border-[var(--keno-yellow)]/50 bg-[var(--keno-yellow-soft)] text-[11px] font-bold text-text"
                >
                  {t("badge")}
                </Badge>
                <h2 className="font-heading text-xl font-extrabold text-text">
                  {activeScenario === "call"
                    ? t("callTitle")
                    : activeScenario === "sms_qr"
                      ? t("smsQrTitle")
                      : t("pauseTitle")}
                </h2>
                <p className="text-xs text-muted">
                  {activeScenario === "call"
                    ? t("callSub")
                    : activeScenario === "sms_qr"
                      ? t("smsQrSub")
                      : t("pauseSub")}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setActiveScenario(null)}
                aria-label={t("close")}
                className="size-9 rounded-lg p-0"
              >
                <X className="size-4" strokeWidth={1.75} aria-hidden="true" />
              </Button>
            </div>

            {activeScenario === "call" ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-2xl border border-dangerous/40 bg-dangerous-soft p-4">
                  <div className="flex items-center gap-2 text-dangerous">
                    <ShieldAlert className="size-5 shrink-0" strokeWidth={2} aria-hidden="true" />
                    <p className="font-heading text-base font-extrabold">
                      {t("callAlert")}
                    </p>
                  </div>
                  <p className="mt-2 text-xs text-text">
                    « Bonjour, service fraude Banque Démo. Donnez-moi le code OTP reçu par SMS immédiatement. »
                  </p>
                </div>

                <TrafficLight
                  state={callEval.riskLevel}
                  labels={trafficLabels}
                  size="sm"
                />

                <ReflexPanel
                  steps={callEval.recommendedReflex}
                  officialContactUrl={officialContactUrl}
                />

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={() =>
                      finishScenario(
                        "call",
                        t("callHangup"),
                        callEval.clues.map((c) => c.label),
                      )
                    }
                    className="min-h-[44px] flex-1 rounded-xl font-semibold"
                  >
                    <PhoneOff className="me-1.5 size-4" strokeWidth={1.75} aria-hidden="true" />
                    {t("callHangup")}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      finishScenario(
                        "call",
                        t("callReport"),
                        callEval.clues.map((c) => c.label),
                      )
                    }
                    className="min-h-[44px] rounded-xl border-dangerous/35 text-dangerous"
                  >
                    <Flag className="me-1.5 size-4" strokeWidth={1.75} aria-hidden="true" />
                    {t("callReport")}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      finishScenario(
                        "call",
                        t("callOfficial"),
                        callEval.clues.map((c) => c.label),
                      )
                    }
                    className="min-h-[44px] rounded-xl border-border bg-surface text-text"
                  >
                    <ExternalLink className="me-1.5 size-4" strokeWidth={1.75} aria-hidden="true" />
                    {t("callOfficial")}
                  </Button>
                </div>
              </div>
            ) : null}

            {activeScenario === "sms_qr" ? (
              <div className="mt-5 space-y-4">
                <div className="space-y-2 rounded-2xl border border-border bg-surface p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-brand">
                    <Link2 className="size-4" strokeWidth={1.75} aria-hidden="true" />
                    <span>SMS</span>
                  </div>
                  <p className="text-xs leading-relaxed text-text">{smsSampleText}</p>
                  <TrafficLight
                    state={linkEval.riskLevel}
                    labels={trafficLabels}
                    size="sm"
                  />
                </div>

                <div className="space-y-2 rounded-2xl border border-border bg-surface p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-suspicious">
                    <QrCode className="size-4" strokeWidth={1.75} aria-hidden="true" />
                    <span>{t("qrSampleLabel")}</span>
                  </div>
                  <p className="break-all font-mono text-xs text-muted">{qrPayload}</p>
                  <TrafficLight
                    state={qrEval.riskLevel}
                    labels={trafficLabels}
                    size="sm"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    onClick={() =>
                      finishScenario("sms_qr", t("smsBlock"), [
                        ...linkEval.clues.map((c) => c.label),
                        ...qrEval.clues.map((c) => c.label),
                      ])
                    }
                    className="brand-gradient min-h-[44px] flex-1 rounded-xl font-semibold text-white"
                  >
                    <Flag className="me-1.5 size-4" strokeWidth={1.75} aria-hidden="true" />
                    {t("smsBlock")}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      finishScenario("sms_qr", t("smsVerify"), [
                        ...linkEval.clues.map((c) => c.label),
                        ...qrEval.clues.map((c) => c.label),
                      ])
                    }
                    className="min-h-[44px] rounded-xl border-border bg-surface text-text"
                  >
                    {t("smsVerify")}
                  </Button>
                </div>
              </div>
            ) : null}

            {activeScenario === "pause" ? (
              <div className="mt-5 space-y-4">
                <PauseCard
                  riskLevel={pauseEval.verdict}
                  riskLabel={
                    pauseEval.verdict === "DANGEROUS"
                      ? trafficLabels.dangerous
                      : trafficLabels.suspicious
                  }
                  title={t("pauseTitle")}
                  summary={pauseEval.reasons[0] ?? t("pauseSub")}
                  countdownSeconds={pauseSecondsLeft}
                  clues={pauseEval.reasons}
                />

                <ReflexPanel
                  steps={pauseEval.reflexSteps}
                  officialContactUrl={officialContactUrl}
                />

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    onClick={() =>
                      finishScenario("pause", t("pauseCancel"), pauseEval.reasons)
                    }
                    className="brand-gradient min-h-[44px] flex-1 rounded-xl font-semibold text-white"
                  >
                    {t("pauseCancel")}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      finishScenario("pause", t("pauseVerify"), pauseEval.reasons)
                    }
                    className="min-h-[44px] rounded-xl border-border bg-surface text-text"
                  >
                    {t("pauseVerify")}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      finishScenario("pause", t("pauseReport"), pauseEval.reasons)
                    }
                    className="min-h-[44px] rounded-xl border-dangerous/35 text-dangerous"
                  >
                    {t("pauseReport")}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={pauseSecondsLeft > 0}
                    onClick={() =>
                      finishScenario("pause", t("pauseProceed"), pauseEval.reasons)
                    }
                    className="min-h-[44px] rounded-xl text-xs text-muted"
                  >
                    {pauseSecondsLeft > 0
                      ? t("pauseCountdown", { seconds: pauseSecondsLeft })
                      : t("pauseProceed")}
                  </Button>
                </div>
              </div>
            ) : null}

            <div className="mt-4">
              <MandatoryNotices />
            </div>
          </div>
        </div>
      ) : null}

      {/* Scenario Debrief Modal */}
      {debrief ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-bg/75 p-4 backdrop-blur-md"
        >
          <div className="w-full max-w-lg space-y-4 rounded-3xl border border-safe/40 bg-card p-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <span className="inline-flex size-10 items-center justify-center rounded-full bg-safe-soft text-safe">
                <CheckCircle2 className="size-5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-heading text-lg font-extrabold text-text">
                  {t("debriefTitle")}
                </h2>
                <p className="text-xs text-muted">{t("debriefReflex")}</p>
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-border bg-surface p-4 text-xs">
              <div>
                <p className="font-semibold text-muted">{t("debriefChoice")}</p>
                <p className="mt-0.5 font-bold text-text">{debrief.userChoice}</p>
              </div>
              <div>
                <p className="font-semibold text-muted">{t("debriefClues")}</p>
                <ul className="mt-1 list-disc space-y-1 ps-4 text-text">
                  {debrief.clues.slice(0, 4).map((clue, idx) => (
                    <li key={`${clue}-${idx}`}>{clue}</li>
                  ))}
                </ul>
              </div>
            </div>

            <MandatoryNotices />

            <Button
              type="button"
              onClick={() => setDebrief(null)}
              className="brand-gradient min-h-[44px] w-full rounded-xl font-semibold text-white"
            >
              {t("debriefDone")}
            </Button>
          </div>
        </div>
      ) : null}
    </>
  );
}
