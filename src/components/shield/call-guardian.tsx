"use client";

import {
  AlertTriangle,
  ExternalLink,
  Flag,
  Info,
  Loader2,
  Pause,
  Phone,
  PhoneCall,
  PhoneOff,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  SkipForward,
  Sparkles,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { type FormEvent, type ReactElement, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { ClueChip } from "@/components/shared/clue-chip";
import { MandatoryNotices } from "@/components/shared/mandatory-notices";
import { PhoneFrame } from "@/components/shared/phone-frame";
import { TrafficLight } from "@/components/shared/traffic-light";
import { ReflexPanel } from "@/components/shield/reflex-panel";
import { RiskGauge } from "@/components/shield/risk-gauge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { CALL_SCRIPT_FIXTURES } from "@/fixtures";
import { buildHeuristicCallResult } from "@/lib/ai/call-heuristics";
import type { CallAnalysisResult, UnifiedRiskLevel } from "@/lib/ai/schemas";
import { cn } from "@/lib/utils";

interface CallApiResponse extends CallAnalysisResult {
  source: "ai" | "heuristics" | "golden";
  fallback: boolean;
}

interface CallGuardianProps {
  officialContactUrl: string;
}

function toChipSeverity(
  severity: UnifiedRiskLevel,
): "high" | "medium" | "info" {
  if (severity === "DANGEROUS") return "high";
  if (severity === "SUSPICIOUS") return "medium";
  return "info";
}

export function CallGuardian({
  officialContactUrl,
}: CallGuardianProps): ReactElement {
  const t = useTranslations("callGuardianPage");
  const tDemo = useTranslations("demo");
  const tMandatory = useTranslations("mandatory");
  const locale = useLocale() as "fr" | "en" | "ar";

  const scenarios = useMemo(() => CALL_SCRIPT_FIXTURES.slice(0, 8), []);
  const [selectedId, setSelectedId] = useState<string>(scenarios[0]?.id ?? "");
  const [visibleLines, setVisibleLines] = useState<number>(1);
  const [playing, setPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<1 | 1.5 | 2>(1);
  const [hungUp, setHungUp] = useState<boolean>(false);
  const [reporting, setReporting] = useState<boolean>(false);

  const [customTranscript, setCustomTranscript] = useState<string>("");
  const [customLoading, setCustomLoading] = useState<boolean>(false);
  const [customResult, setCustomResult] = useState<CallApiResponse | null>(null);

  const activeScenario = useMemo(
    () => scenarios.find((s) => s.id === selectedId) ?? scenarios[0],
    [scenarios, selectedId],
  );

  useEffect(() => {
    if (!playing || !activeScenario || hungUp) return;
    const total = activeScenario.lines.length;
    if (visibleLines >= total) return;
    const timer = window.setTimeout(
      () => {
        setVisibleLines((n) => {
          const next = Math.min(total, n + 1);
          if (next >= total) {
            setPlaying(false);
          }
          return next;
        });
      },
      Math.round(1500 / speed),
    );
    return () => window.clearTimeout(timer);
  }, [playing, visibleLines, activeScenario, speed, hungUp]);

  function selectScenario(id: string): void {
    setSelectedId(id);
    setVisibleLines(1);
    setPlaying(false);
    setHungUp(false);
  }

  const shownTranscriptLines = useMemo(
    () => (activeScenario ? activeScenario.lines.slice(0, visibleLines) : []),
    [activeScenario, visibleLines],
  );

  const liveAssessment = useMemo(() => {
    const joined = shownTranscriptLines
      .map((l) => l.text[locale] ?? l.text.fr)
      .join("\n");
    return buildHeuristicCallResult(joined, locale);
  }, [shownTranscriptLines, locale]);

  const criticalAlertVisible = useMemo(() => {
    if (!activeScenario || hungUp) return false;
    const hitCriticalLine = shownTranscriptLines.some(
      (l) => typeof l.riskDelta === "number" && l.riskDelta >= 40,
    );
    return hitCriticalLine || liveAssessment.riskLevel === "DANGEROUS";
  }, [activeScenario, shownTranscriptLines, liveAssessment.riskLevel, hungUp]);

  async function handleReportCall(noteText: string): Promise<void> {
    if (reporting) return;
    setReporting(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: noteText.slice(0, 1900) }),
      });
      if (!res.ok) throw new Error("report_error");
      toast.success(t("reportSuccess"));
    } catch {
      toast.error(t("reportError"));
    } finally {
      setReporting(false);
    }
  }

  async function handleAnalyzeCustom(e: FormEvent): Promise<void> {
    e.preventDefault();
    const trimmed = customTranscript.trim();
    if (trimmed.length < 10) {
      toast.error(t("customTooShort"));
      return;
    }
    setCustomLoading(true);
    try {
      const res = await fetch("/api/ai/call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript: trimmed,
          locale,
        }),
      });
      const payload = (await res.json()) as
        | CallApiResponse
        | { error?: string };
      if (!res.ok || !("riskScore" in payload)) {
        toast.error(
          "error" in payload && payload.error ? payload.error : t("customError"),
        );
        return;
      }
      setCustomResult(payload);
    } catch {
      const local = buildHeuristicCallResult(trimmed, locale);
      setCustomResult({
        ...local,
        source: "heuristics",
        fallback: true,
      });
      toast.info(t("fallbackNotice"));
    } finally {
      setCustomLoading(false);
    }
  }

  const trafficLabels = {
    safe: tDemo("riskLevels.safe"),
    suspicious: tDemo("riskLevels.suspicious"),
    dangerous: tDemo("riskLevels.dangerous"),
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="border-info/30 bg-info-soft text-xs font-semibold text-info">
              {tMandatory("simulationLabel")}
            </Badge>
            <Badge variant="outline" className="border-border bg-card text-xs font-semibold">
              <Sparkles className="me-1.5 size-3.5 text-primary" strokeWidth={1.75} aria-hidden="true" />
              {t("eyebrow")}
            </Badge>
          </div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-text sm:text-3xl">
            {t("title")}
          </h1>
          <p className="max-w-2xl text-sm text-muted">{t("honestyLine")}</p>
        </div>
      </div>

      <Tabs defaultValue="scenarios" className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-2 bg-card p-1">
          <TabsTrigger value="scenarios" className="min-h-[40px] text-xs font-semibold">
            <PhoneCall className="me-1.5 size-3.5" strokeWidth={1.75} aria-hidden="true" />
            {t("tabs.scenarios")}
          </TabsTrigger>
          <TabsTrigger value="custom" className="min-h-[40px] text-xs font-semibold">
            <ShieldAlert className="me-1.5 size-3.5" strokeWidth={1.75} aria-hidden="true" />
            {t("tabs.custom")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="scenarios" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <Card className="rounded-3xl border-border bg-card shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="font-heading text-base font-bold text-text">
                    {t("scenariosTitle")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {scenarios.map((sc) => {
                    const active = sc.id === activeScenario?.id;
                    return (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => selectScenario(sc.id)}
                        className={cn(
                          "flex w-full items-center justify-between gap-2 rounded-2xl border p-3 text-start transition-colors",
                          active
                            ? "border-primary bg-primary/5"
                            : "border-border bg-surface hover:bg-bg",
                        )}
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-text">
                            {sc.title[locale]}
                          </p>
                          <p className="truncate text-xs text-muted">
                            {sc.callerLabel[locale]}
                          </p>
                        </div>
                        <Badge
                          variant="outline"
                          className={cn(
                            "shrink-0 text-[10px] font-semibold",
                            sc.verifiedByBank
                              ? "border-safe/30 bg-safe-soft text-safe"
                              : "border-border bg-card text-muted",
                          )}
                        >
                          {sc.verifiedByBank ? t("verifiedBadge") : t("unverifiedBadge")}
                        </Badge>
                      </button>
                    );
                  })}
                </CardContent>
              </Card>
            </div>

            <div className="space-y-4 lg:col-span-7">
              {activeScenario ? (
                <PhoneFrame
                  title={t("phoneTitle")}
                  badgeText={tMandatory("simulationLabel")}
                >
                  <div className="space-y-4">
                    {/* Incoming call header */}
                    <div className="flex items-center justify-between gap-2 rounded-2xl border border-border bg-surface p-3">
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            "flex size-10 items-center justify-center rounded-full",
                            activeScenario.verifiedByBank
                              ? "bg-safe-soft text-safe"
                              : "bg-dangerous-soft text-dangerous",
                          )}
                        >
                          <Phone className="size-5" strokeWidth={1.75} aria-hidden="true" />
                        </span>
                        <div>
                          <p className="text-sm font-bold text-text">
                            {activeScenario.callerLabel[locale]}
                          </p>
                          <p className="text-xs text-muted" dir="ltr">
                            {activeScenario.callerDisplay}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-xs font-semibold",
                          activeScenario.verifiedByBank
                            ? "border-safe/30 bg-safe-soft text-safe"
                            : "border-suspicious/30 bg-suspicious-soft text-suspicious",
                        )}
                      >
                        {activeScenario.verifiedByBank ? (
                          <ShieldCheck className="me-1 size-3.5" strokeWidth={1.75} aria-hidden="true" />
                        ) : (
                          <AlertTriangle className="me-1 size-3.5" strokeWidth={1.75} aria-hidden="true" />
                        )}
                        {activeScenario.verifiedByBank
                          ? t("verifiedBadge")
                          : t("unverifiedBadge")}
                      </Badge>
                    </div>

                    {/* Playback controls */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          size="sm"
                          disabled={hungUp}
                          onClick={() => setPlaying((p) => !p)}
                          className="brand-gradient min-h-[40px] rounded-xl px-4 text-xs font-semibold text-white"
                        >
                          {playing ? (
                            <Pause className="me-1.5 size-3.5" strokeWidth={1.75} aria-hidden="true" />
                          ) : (
                            <Play className="me-1.5 size-3.5" strokeWidth={1.75} aria-hidden="true" />
                          )}
                          {playing ? t("pause") : t("play")}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={hungUp || visibleLines >= activeScenario.lines.length}
                          onClick={() =>
                            setVisibleLines((n) =>
                              Math.min(activeScenario.lines.length, n + 1),
                            )
                          }
                          className="min-h-[40px] rounded-xl text-xs"
                        >
                          <SkipForward className="me-1 size-3.5" strokeWidth={1.75} aria-hidden="true" />
                          {t("step")}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => selectScenario(activeScenario.id)}
                          className="min-h-[40px] rounded-xl text-xs"
                        >
                          <RotateCcw className="me-1 size-3.5" strokeWidth={1.75} aria-hidden="true" />
                          {t("reset")}
                        </Button>
                      </div>

                      <div className="flex items-center gap-1 rounded-xl border border-border bg-surface p-0.5 text-xs">
                        {([1, 1.5, 2] as const).map((spd) => (
                          <button
                            key={spd}
                            type="button"
                            onClick={() => setSpeed(spd)}
                            className={cn(
                              "rounded-lg px-2 py-1 font-semibold tabular-nums",
                              speed === spd
                                ? "bg-primary text-primary-foreground"
                                : "text-muted",
                            )}
                          >
                            {spd}x
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Live transcript */}
                    <div className="max-h-56 space-y-2 overflow-y-auto rounded-2xl border border-border bg-surface p-3">
                      {shownTranscriptLines.map((line, i) => (
                        <div
                          key={i}
                          className={cn(
                            "rounded-xl px-3 py-2 text-xs leading-relaxed",
                            line.speaker === "caller"
                              ? "bg-card text-text"
                              : "bg-info-soft text-text",
                          )}
                        >
                          <span className="me-1.5 font-bold uppercase text-muted">
                            {line.speaker === "caller" ? t("callerSpeaker") : t("clientSpeaker")}:
                          </span>
                          <span>{line.text[locale]}</span>
                        </div>
                      ))}
                    </div>

                    {/* Critical high-contrast overlay */}
                    {criticalAlertVisible ? (
                      <div
                        role="alert"
                        className="space-y-3 rounded-2xl border-2 border-dangerous bg-dangerous-soft p-4"
                      >
                        <div className="flex items-center gap-2 text-dangerous">
                          <ShieldAlert className="size-6 shrink-0" strokeWidth={2} aria-hidden="true" />
                          <p className="font-heading text-base font-extrabold">
                            {t("criticalAlertTitle")}
                          </p>
                        </div>
                        <p className="text-xs font-medium text-text">
                          {tMandatory("neverAskCode")}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={() => {
                              setPlaying(false);
                              setHungUp(true);
                              toast.success(t("hungUpToast"));
                            }}
                            className="min-h-[40px] rounded-xl text-xs font-semibold"
                          >
                            <PhoneOff className="me-1.5 size-3.5" strokeWidth={1.75} aria-hidden="true" />
                            {t("hangUpButton")}
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={reporting}
                            onClick={() =>
                              void handleReportCall(
                                `[Gardien de l'appel] ${activeScenario.title[locale]} (${liveAssessment.riskScore}/100)`,
                              )
                            }
                            className="min-h-[40px] rounded-xl border-dangerous/30 bg-card text-xs font-semibold text-dangerous"
                          >
                            <Flag className="me-1.5 size-3.5" strokeWidth={1.75} aria-hidden="true" />
                            {t("reportButton")}
                          </Button>
                          <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="min-h-[40px] rounded-xl border-border bg-card text-xs font-semibold text-text"
                          >
                            <a
                              href={officialContactUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <ExternalLink className="me-1.5 size-3.5" strokeWidth={1.75} aria-hidden="true" />
                              {t("officialChannelButton")}
                            </a>
                          </Button>
                        </div>
                      </div>
                    ) : null}

                    {hungUp ? (
                      <div className="rounded-2xl border border-safe/30 bg-safe-soft p-3 text-xs font-semibold text-safe">
                        {t("callEndedSafe")}
                      </div>
                    ) : null}

                    <TrafficLight
                      state={liveAssessment.riskLevel}
                      labels={trafficLabels}
                      size="sm"
                    />

                    {liveAssessment.clues.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {liveAssessment.clues.map((c) => (
                          <ClueChip
                            key={c.id}
                            label={c.label}
                            explanation={c.explanation}
                            severity={toChipSeverity(c.severity)}
                          />
                        ))}
                      </div>
                    ) : null}

                    <MandatoryNotices />
                  </div>
                </PhoneFrame>
              ) : null}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="custom" className="grid gap-6 lg:grid-cols-12">
          <Card className="rounded-3xl border-border bg-card shadow-sm lg:col-span-6">
            <CardHeader>
              <CardTitle className="font-heading text-lg font-bold text-text">
                {t("customTitle")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAnalyzeCustom} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="custom-call-transcript" className="text-xs font-semibold text-muted">
                    {t("customLabel")}
                  </Label>
                  <Textarea
                    id="custom-call-transcript"
                    value={customTranscript}
                    onChange={(e) => setCustomTranscript(e.target.value)}
                    rows={7}
                    maxLength={4000}
                    placeholder={t("customPlaceholder")}
                    className="resize-y rounded-2xl border-border bg-surface text-sm text-text"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={customLoading || customTranscript.trim().length < 10}
                  className="brand-gradient min-h-[44px] w-full rounded-xl font-semibold text-white"
                >
                  {customLoading ? (
                    <Loader2 className="me-2 size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <PhoneCall className="me-2 size-4" strokeWidth={1.75} aria-hidden="true" />
                  )}
                  {customLoading ? t("analyzing") : t("analyzeCustomButton")}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="lg:col-span-6">
            <PhoneFrame
              title={t("phoneTitle")}
              badgeText={tMandatory("simulationLabel")}
            >
              {!customResult ? (
                <div className="flex min-h-[280px] flex-col items-center justify-center space-y-2 text-center">
                  <PhoneCall className="size-8 text-info" strokeWidth={1.75} aria-hidden="true" />
                  <p className="text-sm font-semibold text-text">{t("customEmptyTitle")}</p>
                  <p className="max-w-xs text-xs text-muted">{t("customEmptyDesc")}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {customResult.fallback ? (
                    <div className="flex items-start gap-2 rounded-xl border border-info/30 bg-info-soft p-3 text-xs text-text">
                      <Info className="mt-0.5 size-4 shrink-0 text-info" strokeWidth={1.75} aria-hidden="true" />
                      <span>{t("fallbackNotice")}</span>
                    </div>
                  ) : null}

                  <TrafficLight
                    state={customResult.riskLevel}
                    labels={trafficLabels}
                    size="sm"
                  />

                  <RiskGauge
                    score={customResult.riskScore}
                    level={customResult.riskLevel}
                    levelLabel={tDemo(`riskLevels.${customResult.riskLevel}`)}
                    scoreLabel={tDemo("scoreLabel")}
                    subtitle={customResult.summary}
                  />

                  {customResult.clues.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {customResult.clues.map((c, idx) => (
                        <ClueChip
                          key={`${c.label}-${idx}`}
                          label={c.label}
                          explanation={c.explanation}
                          severity={toChipSeverity(c.severity)}
                        />
                      ))}
                    </div>
                  ) : null}

                  <ReflexPanel
                    steps={customResult.recommendedReflex}
                    officialContactUrl={officialContactUrl}
                    showMandatoryNotices
                  />
                </div>
              )}
            </PhoneFrame>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
