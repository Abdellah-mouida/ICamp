"use client";

import { motion, type PanInfo, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Flame,
  GraduationCap,
  Info,
  Loader2,
  Mail,
  MessageCircle,
  MessageSquare,
  PhoneCall,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trophy,
  XCircle,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { type ReactElement, useMemo, useState } from "react";
import { toast } from "sonner";
import { ReflexPanel } from "@/components/shield/reflex-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ACADEMY_SCENARIOS, type ScamScenario } from "@/lib/academy/scenarios";
import { cn } from "@/lib/utils";

interface QuizHistoryItem {
  scenarioId: string;
  correct: boolean;
  createdAt: string;
}

interface AcademyViewProps {
  initialResults: QuizHistoryItem[];
  initialSecurityScore: number;
  officialContactUrl: string;
}

interface AnswerFeedback {
  correct: boolean;
  aiTip: string;
  fallback: boolean;
  securityScore?: number;
}

const CONFETTI_COLORS = [
  "bg-brand-from",
  "bg-brand-accent",
  "bg-safe",
  "bg-info",
];

function computeDailyStreak(results: QuizHistoryItem[]): number {
  if (results.length === 0) return 0;
  const days = new Set(results.map((r) => r.createdAt.slice(0, 10)));
  let streak = 0;
  const cursor = new Date();

  const todayKey = cursor.toISOString().slice(0, 10);
  if (!days.has(todayKey)) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  while (days.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

function getChannelIcon(channel: ScamScenario["channel"]): ReactElement {
  switch (channel) {
    case "CALL":
      return <PhoneCall className="size-4" strokeWidth={1.75} aria-hidden="true" />;
    case "EMAIL":
      return <Mail className="size-4" strokeWidth={1.75} aria-hidden="true" />;
    case "WHATSAPP":
      return <MessageCircle className="size-4" strokeWidth={1.75} aria-hidden="true" />;
    default:
      return <MessageSquare className="size-4" strokeWidth={1.75} aria-hidden="true" />;
  }
}

export function AcademyView({
  initialResults,
  initialSecurityScore,
  officialContactUrl,
}: AcademyViewProps): ReactElement {
  const t = useTranslations("academyPage");
  const locale = useLocale() as "fr" | "en" | "ar";
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const [results, setResults] = useState<QuizHistoryItem[]>(initialResults);
  const [securityScore, setSecurityScore] = useState<number>(initialSecurityScore);
  const [currentIndex, setCurrentIndex] = useState<number>(() => {
    const completed = new Set(initialResults.map((r) => r.scenarioId));
    const nextIdx = ACADEMY_SCENARIOS.findIndex((s) => !completed.has(s.id));
    return nextIdx >= 0 ? nextIdx : 0;
  });
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null);
  const [showCelebration, setShowCelebration] = useState<boolean>(false);

  const scenario = ACADEMY_SCENARIOS[currentIndex] ?? ACADEMY_SCENARIOS[0];

  const stats = useMemo(() => {
    const attemptedIds = new Set(results.map((r) => r.scenarioId));
    const correctIds = new Set(
      results.filter((r) => r.correct).map((r) => r.scenarioId),
    );
    const xp =
      correctIds.size * 50 +
      Math.max(0, attemptedIds.size - correctIds.size) * 15;
    const level = Math.min(4, Math.floor(xp / 150) + 1);
    const streak = computeDailyStreak(results);
    const badges = [
      { id: "first_reflex", unlocked: attemptedIds.size >= 1 },
      { id: "eagle_eye", unlocked: correctIds.size >= 5 },
      { id: "zero_trust", unlocked: correctIds.size >= 9 },
      {
        id: "graduate",
        unlocked: attemptedIds.size >= ACADEMY_SCENARIOS.length,
      },
    ];
    return {
      attemptedCount: attemptedIds.size,
      correctCount: correctIds.size,
      xp,
      level,
      streak,
      badges,
      attemptedIds,
    };
  }, [results]);

  async function handleAnswer(guessedIsScam: boolean): Promise<void> {
    if (!scenario || submitting || feedback) return;
    setSubmitting(true);

    try {
      const response = await fetch("/api/academy/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenarioId: scenario.id,
          guessedIsScam,
          locale,
        }),
      });

      if (!response.ok) {
        throw new Error(t("submitError"));
      }

      const data = (await response.json()) as {
        correct: boolean;
        aiTip: string;
        fallback: boolean;
        securityScore?: number;
      };

      setResults((prev) => [
        {
          scenarioId: scenario.id,
          correct: data.correct,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);

      if (typeof data.securityScore === "number") {
        setSecurityScore(data.securityScore);
      }

      setFeedback({
        correct: data.correct,
        aiTip: data.aiTip,
        fallback: data.fallback,
        securityScore: data.securityScore,
      });

      if (data.correct) {
        setShowCelebration(true);
        setTimeout(() => setShowCelebration(false), 1400);
      }

      router.refresh();
    } catch {
      toast.error(t("submitError"));
    } finally {
      setSubmitting(false);
    }
  }

  function handleDragEnd(
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ): void {
    if (feedback || submitting) return;
    if (info.offset.x <= -80) {
      void handleAnswer(true);
    } else if (info.offset.x >= 80) {
      void handleAnswer(false);
    }
  }

  function nextScenario(): void {
    setFeedback(null);
    setCurrentIndex((idx) => (idx + 1) % ACADEMY_SCENARIOS.length);
  }

  function restartTraining(): void {
    setFeedback(null);
    setCurrentIndex(0);
  }

  const reflexSteps = scenario
    ? [
        {
          phase: "STOP" as const,
          action: scenario.correctReflex.stop[locale],
        },
        {
          phase: "VERIFY" as const,
          action: scenario.correctReflex.verify[locale],
        },
        {
          phase: "REPORT" as const,
          action: scenario.correctReflex.report[locale],
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <Badge variant="outline" className="border-border bg-card text-xs font-semibold">
            <GraduationCap
              className="me-1.5 size-3.5 text-brand-from"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            {t("eyebrow")}
          </Badge>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-text sm:text-3xl">
            {t("title")}
          </h1>
          <p className="max-w-2xl text-sm text-muted">{t("subtitle")}</p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5">
          <ShieldCheck className="size-5 text-safe" strokeWidth={1.75} aria-hidden="true" />
          <div className="text-xs">
            <p className="text-muted">{t("securityScoreLabel")}</p>
            <p className="font-heading text-base font-bold text-text tabular-nums">
              {securityScore}/100
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="rounded-xl border-border bg-card">
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-muted">{t("stats.xp")}</p>
              <p className="font-heading text-2xl font-extrabold text-text tabular-nums">
                {stats.xp} XP
              </p>
            </div>
            <Sparkles className="size-6 text-brand-accent" strokeWidth={1.75} aria-hidden="true" />
          </CardContent>
        </Card>

        <Card className="rounded-xl border-border bg-card">
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-muted">{t("stats.level")}</p>
              <p className="font-heading text-lg font-bold text-text">
                {t(`levels.l${stats.level}`)}
              </p>
            </div>
            <Trophy className="size-6 text-brand-from" strokeWidth={1.75} aria-hidden="true" />
          </CardContent>
        </Card>

        <Card className="rounded-xl border-border bg-card">
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-muted">{t("stats.streak")}</p>
              <p className="font-heading text-2xl font-extrabold text-text tabular-nums">
                {stats.streak} {t("stats.days")}
              </p>
            </div>
            <Flame className="size-6 text-brand-from" strokeWidth={1.75} aria-hidden="true" />
          </CardContent>
        </Card>

        <Card className="rounded-xl border-border bg-card">
          <CardContent className="space-y-2 p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted">{t("stats.progress")}</span>
              <span className="font-bold text-text tabular-nums">
                {stats.attemptedCount}/{ACADEMY_SCENARIOS.length}
              </span>
            </div>
            <Progress
              value={(stats.attemptedCount / ACADEMY_SCENARIOS.length) * 100}
              className="h-2"
            />
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap gap-2">
        {stats.badges.map((badge) => (
          <Badge
            key={badge.id}
            variant="outline"
            className={cn(
              "min-h-[36px] gap-1.5 rounded-full px-3 text-xs",
              badge.unlocked
                ? "border-safe/40 bg-safe-soft font-semibold text-safe"
                : "border-border bg-surface text-muted opacity-70",
            )}
          >
            <Award className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
            {t(`badges.${badge.id}`)}
          </Badge>
        ))}
      </div>

      {scenario ? (
        <div className="relative">
          {showCelebration && !prefersReducedMotion ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 -top-4 z-20 flex justify-center gap-3 overflow-hidden"
            >
              {Array.from({ length: 12 }).map((_, idx) => (
                <motion.span
                  key={idx}
                  initial={{ opacity: 1, y: 0, x: 0, rotate: 0, scale: 1 }}
                  animate={{
                    opacity: 0,
                    y: -60 - (idx % 3) * 18,
                    x: (idx - 6) * 24,
                    rotate: idx * 45,
                    scale: 0.6,
                  }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                  className={cn(
                    "size-2.5 rounded-sm",
                    CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
                  )}
                />
              ))}
            </div>
          ) : null}

          <Card className="rounded-xl border-border bg-card shadow-md">
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b border-border">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-lg border border-border bg-surface text-brand-from">
                  {getChannelIcon(scenario.channel)}
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                    {t("scenarioCounter", {
                      current: currentIndex + 1,
                      total: ACADEMY_SCENARIOS.length,
                    })}{" "}
                    · {scenario.channel}
                  </p>
                  <CardTitle className="font-heading text-base font-bold text-text sm:text-lg">
                    {scenario.title[locale]}
                  </CardTitle>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {stats.attemptedIds.has(scenario.id) ? (
                  <Badge variant="outline" className="border-info/30 bg-info-soft text-xs text-text">
                    {t("alreadyPracticed")}
                  </Badge>
                ) : null}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={restartTraining}
                  className="min-h-[36px] text-xs text-muted hover:text-text"
                >
                  <RotateCcw className="me-1.5 size-3.5" strokeWidth={1.75} aria-hidden="true" />
                  {t("restartButton")}
                </Button>
              </div>
            </CardHeader>

            <CardContent className="space-y-6 p-5 sm:p-6">
              <motion.div
                drag={!feedback && !submitting && !prefersReducedMotion ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.3}
                onDragEnd={handleDragEnd}
                className={cn(
                  "rounded-xl border p-5 shadow-sm",
                  scenario.channel === "WHATSAPP"
                    ? "border-safe/30 bg-safe-soft/25"
                    : scenario.channel === "CALL"
                      ? "border-brand-from/30 bg-surface"
                      : "border-border bg-surface",
                  !feedback && !prefersReducedMotion && "cursor-grab active:cursor-grabbing",
                )}
              >
                <p className="text-base leading-relaxed text-text">
                  {scenario.content[locale]}
                </p>
                {!feedback ? (
                  <p className="mt-3 text-xs text-muted md:hidden">
                    {t("swipeHint")}
                  </p>
                ) : null}
              </motion.div>

              {!feedback ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  <Button
                    type="button"
                    disabled={submitting}
                    onClick={() => void handleAnswer(true)}
                    className="min-h-[48px] bg-dangerous text-sm font-semibold text-white hover:bg-dangerous/90"
                  >
                    {submitting ? (
                      <Loader2 className="me-2 size-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <ShieldAlert className="me-2 size-4" strokeWidth={1.75} aria-hidden="true" />
                    )}
                    {t("choiceScam")}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    disabled={submitting}
                    onClick={() => void handleAnswer(false)}
                    className="min-h-[48px] border-safe/40 bg-safe-soft/50 text-sm font-semibold text-safe hover:bg-safe-soft"
                  >
                    {submitting ? (
                      <Loader2 className="me-2 size-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <ShieldCheck className="me-2 size-4" strokeWidth={1.75} aria-hidden="true" />
                    )}
                    {t("choiceLegit")}
                  </Button>
                </div>
              ) : (
                <div className="space-y-5" aria-live="polite">
                  <div
                    className={cn(
                      "flex items-start gap-3 rounded-xl border p-4",
                      feedback.correct
                        ? "border-safe/40 bg-safe-soft text-text"
                        : "border-suspicious/50 bg-suspicious-soft text-text",
                    )}
                  >
                    {feedback.correct ? (
                      <CheckCircle2
                        className="mt-0.5 size-5 shrink-0 text-safe"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    ) : (
                      <XCircle
                        className="mt-0.5 size-5 shrink-0 text-dangerous"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    )}
                    <div className="space-y-1.5">
                      <p className="font-heading text-sm font-bold">
                        {feedback.correct
                          ? t("correctHeading")
                          : t("incorrectHeading")}
                      </p>
                      <p className="text-sm leading-relaxed text-text/90">
                        {feedback.aiTip}
                      </p>
                      {feedback.fallback ? (
                        <p className="inline-flex items-center gap-1 text-xs text-muted">
                          <Info className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                          {t("storedTipNotice")}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  {scenario.redFlags[locale].length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                        {t("redFlagsLabel")}
                      </p>
                      <ul className="space-y-1.5 rounded-lg border border-border bg-surface p-3.5">
                        {scenario.redFlags[locale].map((flag, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-text">
                            <AlertTriangle
                              className="mt-0.5 size-3.5 shrink-0 text-dangerous"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                            <span>{flag}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  <ReflexPanel
                    steps={reflexSteps}
                    officialContactUrl={officialContactUrl}
                  />

                  <div className="flex justify-end">
                    <Button
                      type="button"
                      onClick={nextScenario}
                      className="brand-gradient min-h-[44px] px-6 font-semibold text-white"
                    >
                      {t("nextScenarioButton")}
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {ACADEMY_SCENARIOS.map((item, idx) => {
              const done = stats.attemptedIds.has(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setFeedback(null);
                    setCurrentIndex(idx);
                  }}
                  aria-label={`${t("scenarioCounter", {
                    current: idx + 1,
                    total: ACADEMY_SCENARIOS.length,
                  })}: ${item.title[locale]}`}
                  className={cn(
                    "min-h-[36px] min-w-[36px] rounded-lg border px-2.5 text-xs font-semibold tabular-nums transition-colors",
                    idx === currentIndex
                      ? "border-brand-from bg-brand-from/15 text-brand-from"
                      : done
                        ? "border-safe/40 bg-safe-soft text-safe"
                        : "border-border bg-card text-muted hover:text-text",
                  )}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
