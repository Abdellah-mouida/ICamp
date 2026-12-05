"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  BotMessageSquare,
  CreditCard,
  Fingerprint,
  Flag,
  GraduationCap,
  HeartPulse,
  Home,
  Link2,
  PauseCircle,
  PhoneCall,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Train,
  Utensils,
  Wallet,
  Zap,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { type ReactElement, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CountUp } from "@/components/motion/count-up";
import { KenoMark } from "@/components/shared/keno-mark";
import { RiskBadge } from "@/components/shield/risk-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link, useRouter } from "@/i18n/navigation";
import type { BankUserContext } from "@/lib/bank";
import { cn } from "@/lib/utils";

interface DashboardViewProps {
  context: BankUserContext;
}

function getCategoryIcon(category: string) {
  switch (category) {
    case "food":
      return Utensils;
    case "transport":
    case "logistics":
      return Train;
    case "health":
      return HeartPulse;
    case "housing":
      return Home;
    case "utilities":
    case "telecom":
      return Zap;
    case "groceries":
    case "suppliers":
      return ShoppingBag;
    case "transfer":
      return ArrowLeftRight;
    case "income":
    case "revenue":
      return ArrowDownLeft;
    default:
      return Wallet;
  }
}

function maskIban(iban: string): string {
  if (iban.length <= 8) return iban;
  return `${iban.slice(0, 4)} •••• •••• ${iban.slice(-4)}`;
}

export function DashboardView({ context }: DashboardViewProps): ReactElement {
  const t = useTranslations("bank.dashboard");
  const tBrand = useTranslations("brand");
  const locale = useLocale() as "fr" | "en" | "ar";
  const prefersReducedMotion = useReducedMotion();
  const [cardFlipped, setCardFlipped] = useState(false);
  const [resettingDemo, setResettingDemo] = useState(false);
  const router = useRouter();

  async function handleResetDemo(): Promise<void> {
    setResettingDemo(true);
    try {
      await fetch("/api/demo/guest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ persona: "student", action: "reset" }),
      });
      toast.success(t("resetDemoSuccess"));
      router.refresh();
    } catch {
      toast.error("Reset failed");
    } finally {
      setResettingDemo(false);
    }
  }

  const numberLocale =
    locale === "ar" ? "ar-MA" : locale === "en" ? "en-US" : "fr-MA";

  function formatMoney(amount: number, currency = "MAD"): string {
    return new Intl.NumberFormat(numberLocale, {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }

  function formatDate(iso: string): string {
    return new Intl.DateTimeFormat(numberLocale, {
      month: "short",
      day: "numeric",
    }).format(new Date(iso));
  }

  const totalBalance = useMemo(
    () => context.accounts.reduce((sum, acc) => sum + acc.balance, 0),
    [context.accounts],
  );

  const spendingByCategory = useMemo(() => {
    const totals = new Map<string, number>();
    for (const tx of context.transactions) {
      if (tx.amount < 0) {
        const key = tx.category || "other";
        totals.set(key, (totals.get(key) ?? 0) + Math.abs(tx.amount));
      }
    }
    return Array.from(totals.entries())
      .map(([category, amount]) => ({
        category: t.has(`categories.${category}`)
          ? t(`categories.${category}`)
          : category,
        amount: Math.round(amount),
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 6);
  }, [context.transactions, t]);

  const score = Math.max(0, Math.min(100, context.user.securityScore));
  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - score / 100);
  const scoreStroke =
    score >= 75
      ? "var(--safe)"
      : score >= 50
        ? "var(--suspicious)"
        : "var(--dangerous)";

  const quickActions = [
    {
      href: "/keno-call",
      label: t("quickActions.callGuardian"),
      desc: t("quickActions.callGuardianDesc"),
      icon: PhoneCall,
      tone: "bg-dangerous-soft text-dangerous",
    },
    {
      href: "/keno-link",
      label: t("quickActions.linkChecker"),
      desc: t("quickActions.linkCheckerDesc"),
      icon: Link2,
      tone: "bg-brand-soft text-brand",
    },
    {
      href: "/keno-pause",
      label: t("quickActions.shield"),
      desc: t("quickActions.shieldDesc"),
      icon: PauseCircle,
      tone: "bg-[var(--keno-yellow-soft)] text-[var(--keno-yellow-ink)]",
    },
    {
      href: "/ask",
      label: t("quickActions.coach"),
      desc: t("quickActions.coachDesc"),
      icon: BotMessageSquare,
      tone: "bg-info-soft text-info",
    },
  ] as const;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-muted">{t("welcome")}</p>
          <h1 className="font-heading text-2xl font-extrabold tracking-tight text-text sm:text-3xl">
            {context.user.name}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={resettingDemo}
            onClick={() => void handleResetDemo()}
            className="min-h-[44px] rounded-xl border-border bg-surface px-4 text-xs font-semibold text-text"
          >
            <RotateCcw className="me-1.5 size-4" strokeWidth={1.75} aria-hidden="true" />
            <span>{t("resetDemoButton")}</span>
          </Button>
          <Button
            asChild
            className="brand-gradient min-h-[44px] rounded-xl px-5 font-semibold text-white shadow-sm hover:brightness-105"
          >
            <Link href="/transfer">
              <ArrowUpRight className="me-2 size-4" strokeWidth={1.75} aria-hidden="true" />
              <span>{t("newTransferCta")}</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* Balance + Accounts + Security Score */}
      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="rounded-xl border-border bg-card shadow-sm lg:col-span-4">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-sm font-medium text-muted">
                {t("totalBalance")}
              </CardTitle>
              <Badge
                variant="outline"
                className="border-info/30 bg-info-soft text-[11px] font-semibold text-text"
              >
                {tBrand("demoBadge")}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="font-heading text-3xl font-extrabold tabular-nums text-text sm:text-4xl">
              <CountUp to={totalBalance} decimals={2} suffix=" MAD" />
            </div>

            <div className="space-y-2.5">
              {context.accounts.map((acc) => (
                <div
                  key={acc.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border bg-surface p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-text">
                      {acc.type}
                    </p>
                    <p className="font-mono text-xs text-muted">
                      {maskIban(acc.iban)}
                    </p>
                  </div>
                  <p className="shrink-0 font-heading text-sm font-bold tabular-nums text-text">
                    {formatMoney(acc.balance, acc.currency)}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Interactive Virtual Demo Card */}
        <div className="lg:col-span-4">
          <div className="flex h-full flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-muted">{t("virtualCard")}</p>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setCardFlipped((prev) => !prev)}
                className="min-h-[36px] gap-1.5 text-xs text-muted hover:text-text"
              >
                <RefreshCw className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>{t("flipCard")}</span>
              </Button>
            </div>

            <div className="relative my-3 [perspective:1000px]">
              <motion.div
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { rotateY: cardFlipped ? 180 : 0 }
                }
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformStyle: "preserve-3d" }}
                className="relative h-44 w-full"
              >
                {/* Front */}
                <div
                  className={cn(
                    "brand-gradient absolute inset-0 flex flex-col justify-between rounded-xl p-5 text-white shadow-brand",
                    cardFlipped && prefersReducedMotion && "hidden",
                  )}
                  style={{ backfaceVisibility: "hidden" }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <KenoMark size="xs" />
                      <span className="font-heading text-sm font-bold">
                        Banque Démo
                      </span>
                    </div>
                    <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold">
                      DEMO
                    </span>
                  </div>

                  <div>
                    <p className="font-mono text-lg font-semibold tracking-widest tabular-nums">
                      4532 •••• •••• 1904
                    </p>
                  </div>

                  <div className="flex items-end justify-between text-xs">
                    <div>
                      <p className="text-white/75">{t("cardHolder")}</p>
                      <p className="font-semibold uppercase">
                        {context.user.name}
                      </p>
                    </div>
                    <CreditCard className="size-6 opacity-85" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                </div>

                {/* Back */}
                <div
                  className={cn(
                    "absolute inset-0 flex flex-col justify-between rounded-xl border border-border bg-surface p-5 text-text shadow-md",
                    !cardFlipped && prefersReducedMotion && "hidden",
                  )}
                  style={{
                    backfaceVisibility: "hidden",
                    transform: prefersReducedMotion ? undefined : "rotateY(180deg)",
                  }}
                >
                  <div className="h-7 w-full rounded bg-text/15" />
                  <div className="flex items-center justify-between rounded-md border border-border bg-card px-3 py-2 text-xs">
                    <span className="text-muted">CVC (Demo)</span>
                    <span className="font-mono font-bold">•••</span>
                  </div>
                  <p className="text-xs leading-relaxed text-muted">
                    {t("cardBackWarning")}
                  </p>
                </div>
              </motion.div>
            </div>

            <p className="text-xs text-muted">{t("cardFooterNote")}</p>
          </div>
        </div>

        {/* Security Score Ring */}
        <Card className="rounded-xl border-border bg-card shadow-sm lg:col-span-4">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted">
              {t("securityScoreTitle")}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="relative flex size-28 shrink-0 items-center justify-center">
                <svg
                  viewBox="0 0 112 112"
                  className="size-28 -rotate-90"
                  role="img"
                  aria-label={`${t("securityScoreTitle")}: ${score}/100`}
                >
                  <circle
                    cx="56"
                    cy="56"
                    r={ringRadius}
                    fill="none"
                    stroke="var(--border)"
                    strokeWidth="10"
                  />
                  <motion.circle
                    cx="56"
                    cy="56"
                    r={ringRadius}
                    fill="none"
                    stroke={scoreStroke}
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    initial={false}
                    animate={{ strokeDashoffset: ringOffset }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { duration: 0.7, ease: [0.22, 1, 0.36, 1] }
                    }
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="font-heading text-2xl font-extrabold tabular-nums text-text">
                    {score}
                  </span>
                  <span className="block text-[10px] text-muted">/100</span>
                </div>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-safe/30 bg-safe-soft px-2.5 py-0.5 font-semibold text-safe">
                  <ShieldCheck className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>
                    {score >= 75
                      ? t("scoreLevels.strong")
                      : score >= 50
                        ? t("scoreLevels.growing")
                        : t("scoreLevels.needsAttention")}
                  </span>
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-0.5 font-medium text-text">
                  <Fingerprint className="size-3.5 text-info" strokeWidth={1.75} aria-hidden="true" />
                  <span>
                    {context.lastDeviceTrusted
                      ? t("deviceTrustedBadge")
                      : t("deviceUnverifiedBadge")}
                  </span>
                </div>
                <p className="text-muted">
                  {t("scoreBreakdown", {
                    quizzes: context.stats.quizCorrectCount,
                    reports: context.stats.reportsCount,
                  })}
                </p>
              </div>
            </div>

            <Button
              asChild
              variant="outline"
              size="sm"
              className="min-h-[40px] w-full border-border bg-surface text-text hover:bg-bg"
            >
              <Link href="/academy">
                <GraduationCap
                  className="me-2 size-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>{t("boostScoreCta")}</span>
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.href}
              href={action.href}
              className="group flex items-start gap-3 rounded-xl border border-border bg-card p-4 shadow-sm transition-all hover:border-primary/40 hover:shadow-md"
            >
              <span
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-lg",
                  action.tone,
                )}
              >
                <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-heading text-sm font-bold text-text group-hover:text-primary">
                  {action.label}
                </p>
                <p className="mt-0.5 text-xs text-muted">{action.desc}</p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Recent Vigilance Alerts */}
      {context.recentAlerts.length > 0 ? (
        <Card className="rounded-3xl border-border bg-card shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-base font-bold text-text">
              {t("recentAlertsTitle")}
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {context.recentAlerts.map((alert) => (
              <div
                key={alert.id}
                className="flex items-center justify-between gap-2 rounded-2xl border border-border bg-surface p-3"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase text-muted">
                    {alert.source}
                  </p>
                  <p className="truncate text-xs font-semibold text-text">
                    {alert.title}
                  </p>
                </div>
                <RiskBadge
                  level={alert.riskLevel}
                  label={`${alert.riskScore}/100`}
                />
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {/* Spending Chart + Recent Transactions */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="rounded-xl border-border bg-card shadow-sm lg:col-span-5">
          <CardHeader>
            <CardTitle className="font-heading text-lg font-bold text-text">
              {t("spendingChartTitle")}
            </CardTitle>
            <p className="text-xs text-muted">{t("spendingChartSubtitle")}</p>
          </CardHeader>
          <CardContent>
            {spendingByCategory.length === 0 ? (
              <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted">
                {t("noChartData")}
              </div>
            ) : (
              <div className="h-64 w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={spendingByCategory}
                    margin={{ top: 8, right: 8, left: 0, bottom: 8 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--border)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="category"
                      tick={{ fill: "var(--muted)", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: "var(--muted)", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      width={48}
                    />
                    <Tooltip
                      cursor={{ fill: "rgba(249, 115, 22, 0.08)" }}
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        borderColor: "var(--border)",
                        borderRadius: "10px",
                        color: "var(--text)",
                        fontSize: "12px",
                      }}
                    />
                    <Bar
                      dataKey="amount"
                      radius={[8, 8, 0, 0]}
                      isAnimationActive={!prefersReducedMotion}
                    >
                      {spendingByCategory.map((_, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={index === 0 ? "var(--primary)" : "var(--info)"}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-xl border-border bg-card shadow-sm lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle className="font-heading text-lg font-bold text-text">
                {t("recentTransactionsTitle")}
              </CardTitle>
              <p className="text-xs text-muted">
                {t("recentTransactionsSubtitle")}
              </p>
            </div>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="min-h-[36px] border-border bg-surface text-xs text-text"
            >
              <Link href="/reports">
                <Flag className="me-1.5 size-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>{t("reportsCta")}</span>
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {context.transactions.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted">
                {t("noTransactions")}
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {context.transactions.slice(0, 10).map((tx) => {
                  const Icon = getCategoryIcon(tx.category);
                  const isIncome = tx.amount > 0;
                  const isFlagged = tx.status === "FLAGGED";

                  return (
                    <li
                      key={tx.id}
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={cn(
                            "flex size-9 shrink-0 items-center justify-center rounded-lg",
                            isFlagged
                              ? "bg-dangerous-soft text-dangerous"
                              : isIncome
                                ? "bg-safe-soft text-safe"
                                : "bg-surface text-muted",
                          )}
                        >
                          {isFlagged ? (
                            <ShieldAlert
                              className="size-4"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                          ) : (
                            <Icon
                              className="size-4"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                          )}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-sm font-medium text-text">
                              {tx.label}
                            </p>
                            {isFlagged ? (
                              <Badge
                                variant="outline"
                                className="border-dangerous/30 bg-dangerous-soft px-2 py-0 text-[10px] font-semibold text-dangerous"
                              >
                                {t("flaggedBadge")}
                              </Badge>
                            ) : null}
                          </div>
                          <p className="text-xs text-muted">
                            {formatDate(tx.createdAt)} · {tx.accountType}
                          </p>
                        </div>
                      </div>

                      <span
                        className={cn(
                          "shrink-0 font-heading text-sm font-bold tabular-nums",
                          isIncome ? "text-safe" : "text-text",
                        )}
                      >
                        {isIncome ? "+" : ""}
                        {formatMoney(tx.amount)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
