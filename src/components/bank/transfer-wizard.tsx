"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flag,
  Info,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { type ReactElement, useEffect, useState } from "react";
import { toast } from "sonner";
import { ReflexPanel } from "@/components/shield/reflex-panel";
import { RiskGauge } from "@/components/shield/risk-gauge";
import { StepUpModal } from "@/components/shield/step-up-modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Link, useRouter } from "@/i18n/navigation";
import type { GuardResult } from "@/lib/ai/schemas";
import type { BankAccountView, BankBeneficiaryView } from "@/lib/bank";
import { cn } from "@/lib/utils";

interface TransferWizardProps {
  accounts: BankAccountView[];
  beneficiaries: BankBeneficiaryView[];
  officialContactUrl: string;
  enrolledDeviceHash?: string | null;
}

interface GuardApiResponse extends GuardResult {
  source: "ai" | "heuristics";
  fallback: boolean;
  checkId?: string;
}

type ContextFlags = {
  someoneCalledMe: boolean;
  toldToHurry: boolean;
  askedToKeepSecret: boolean;
  newBeneficiary: boolean;
  askedForCode: boolean;
};

type Step = 1 | 2 | 3 | 4;

export function TransferWizard({
  accounts,
  beneficiaries,
  officialContactUrl,
  enrolledDeviceHash = null,
}: TransferWizardProps): ReactElement {
  const t = useTranslations("bank.transfer");
  const locale = useLocale() as "fr" | "en" | "ar";
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const [step, setStep] = useState<Step>(1);
  const [accountId, setAccountId] = useState<string>(accounts[0]?.id ?? "");
  const [beneficiaryMode, setBeneficiaryMode] = useState<"existing" | "new">(
    beneficiaries.length > 0 ? "existing" : "new",
  );
  const [selectedBeneficiaryId, setSelectedBeneficiaryId] = useState<string>(
    beneficiaries[0]?.id ?? "",
  );
  const [newName, setNewName] = useState("");
  const [newIban, setNewIban] = useState("MA6400000000900900000999");
  const [amountInput, setAmountInput] = useState("450");
  const [note, setNote] = useState("");

  const [contextFlags, setContextFlags] = useState<ContextFlags>({
    someoneCalledMe: false,
    toldToHurry: false,
    askedToKeepSecret: false,
    newBeneficiary: beneficiaries[0]?.isNew ?? beneficiaries.length === 0,
    askedForCode: false,
  });

  const [checkingGuard, setCheckingGuard] = useState(false);
  const [guardResult, setGuardResult] = useState<GuardApiResponse | null>(null);
  const [cooldownLeft, setCooldownLeft] = useState(0);
  const [submittingDecision, setSubmittingDecision] = useState(false);
  const [stepUpOpen, setStepUpOpen] = useState(false);
  const [outcome, setOutcome] = useState<{
    executed: boolean;
    decision: "PROCEEDED" | "CANCELLED" | "VERIFIED_FIRST";
    reported?: boolean;
  } | null>(null);

  const selectedAccount = accounts.find((a) => a.id === accountId) ?? accounts[0];
  const selectedBeneficiary = beneficiaries.find(
    (b) => b.id === selectedBeneficiaryId,
  );
  const parsedAmount = Number.parseFloat(amountInput);

  useEffect(() => {
    if (cooldownLeft <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownLeft((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownLeft]);

  function selectExistingBeneficiary(b: BankBeneficiaryView): void {
    setBeneficiaryMode("existing");
    setSelectedBeneficiaryId(b.id);
    setContextFlags((prev) => ({ ...prev, newBeneficiary: b.isNew }));
  }

  function switchToNewBeneficiary(): void {
    setBeneficiaryMode("new");
    setContextFlags((prev) => ({ ...prev, newBeneficiary: true }));
  }

  function toggleFlag(key: keyof ContextFlags): void {
    setContextFlags((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function validateStep1(): boolean {
    if (beneficiaryMode === "existing") {
      if (!selectedBeneficiary) {
        toast.error(t("errors.selectBeneficiary"));
        return false;
      }
      return true;
    }
    if (newName.trim().length < 2 || newIban.trim().length < 8) {
      toast.error(t("errors.invalidNewBeneficiary"));
      return false;
    }
    return true;
  }

  function validateStep2(): boolean {
    if (!selectedAccount) {
      toast.error(t("errors.noAccount"));
      return false;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      toast.error(t("errors.invalidAmount"));
      return false;
    }
    if (parsedAmount > selectedAccount.balance) {
      toast.error(t("errors.insufficientFunds"));
      return false;
    }
    return true;
  }

  async function runGuardAndReview(): Promise<void> {
    if (!validateStep1() || !validateStep2()) return;

    const beneficiaryName =
      beneficiaryMode === "existing"
        ? (selectedBeneficiary?.name ?? "")
        : newName.trim();
    const beneficiaryIban =
      beneficiaryMode === "existing"
        ? selectedBeneficiary?.iban
        : newIban.trim();
    const isNew =
      beneficiaryMode === "new" || Boolean(selectedBeneficiary?.isNew);

    setCheckingGuard(true);
    try {
      const response = await fetch("/api/ai/pause", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: parsedAmount,
          beneficiaryId:
            beneficiaryMode === "existing" ? selectedBeneficiary?.id : undefined,
          beneficiaryName,
          beneficiaryIban,
          isNewBeneficiary: isNew,
          note: note.trim() || undefined,
          locale,
          context: contextFlags,
        }),
      });

      const payload = (await response.json()) as
        | GuardApiResponse
        | { error?: string };

      if (!response.ok || !("verdict" in payload)) {
        toast.error(
          "error" in payload && payload.error ? payload.error : t("errors.guardFailed"),
        );
        return;
      }

      setGuardResult(payload);
      setCooldownLeft(
        payload.verdict === "DANGEROUS"
          ? Math.max(60, payload.coolingOffSeconds)
          : payload.verdict === "SUSPICIOUS"
            ? Math.max(12, payload.coolingOffSeconds)
            : 0,
      );
      setStep(4);
    } catch {
      toast.error(t("errors.guardFailed"));
    } finally {
      setCheckingGuard(false);
    }
  }

  async function submitTransferDecision(
    decision: "PROCEEDED" | "CANCELLED" | "VERIFIED_FIRST",
    alsoReport = false,
  ): Promise<void> {
    if (!selectedAccount) return;
    setSubmittingDecision(true);
    try {
      const response = await fetch("/api/transfers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountId: selectedAccount.id,
          beneficiaryId:
            beneficiaryMode === "existing" ? selectedBeneficiary?.id : undefined,
          newBeneficiary:
            beneficiaryMode === "new"
              ? { name: newName.trim(), iban: newIban.trim() }
              : undefined,
          amount: parsedAmount,
          note: note.trim() || undefined,
          guardCheckId: guardResult?.checkId,
          decision,
        }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        executed?: boolean;
        error?: string;
      };

      if (!response.ok || !payload.ok) {
        toast.error(payload.error ?? t("errors.transferFailed"));
        return;
      }

      if (alsoReport) {
        const summary = [
          `Blocked suspicious demo transfer (${parsedAmount} MAD)`,
          `Beneficiary: ${beneficiaryMode === "existing" ? selectedBeneficiary?.name : newName.trim()}`,
          guardResult?.reasons.length
            ? `Signals: ${guardResult.reasons.join("; ")}`
            : "",
        ]
          .filter(Boolean)
          .join(" — ");

        await fetch("/api/reports", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ note: summary }),
        });
      }

      setOutcome({
        executed: Boolean(payload.executed),
        decision,
        reported: alsoReport,
      });

      if (decision === "PROCEEDED") {
        toast.success(t("toasts.executed"));
      } else if (alsoReport) {
        toast.success(t("toasts.reported"));
      } else {
        toast.info(t("toasts.paused"));
      }

      router.refresh();
    } catch {
      toast.error(t("errors.transferFailed"));
    } finally {
      setSubmittingDecision(false);
    }
  }

  function resetWizard(): void {
    setStep(1);
    setGuardResult(null);
    setCooldownLeft(0);
    setOutcome(null);
    setNote("");
  }

  if (accounts.length === 0) {
    return (
      <Card className="border-border bg-card">
        <CardContent className="p-8 text-center text-sm text-muted">
          {t("errors.noAccount")}
        </CardContent>
      </Card>
    );
  }

  const numberLocale =
    locale === "ar" ? "ar-MA" : locale === "en" ? "en-US" : "fr-MA";
  const formattedAmount = Number.isFinite(parsedAmount)
    ? new Intl.NumberFormat(numberLocale, {
        style: "currency",
        currency: "MAD",
      }).format(parsedAmount)
    : "0 MAD";

  const stepLabels = [
    t("steps.beneficiary"),
    t("steps.amount"),
    t("steps.reason"),
    t("steps.review"),
  ];

  const contextItems: Array<{ key: keyof ContextFlags; label: string }> = [
    { key: "someoneCalledMe", label: t("contextChips.someoneCalledMe") },
    { key: "toldToHurry", label: t("contextChips.toldToHurry") },
    { key: "askedToKeepSecret", label: t("contextChips.askedToKeepSecret") },
    { key: "newBeneficiary", label: t("contextChips.newBeneficiary") },
    { key: "askedForCode", label: t("contextChips.askedForCode") },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold tracking-tight text-text sm:text-3xl">
          {t("title")}
        </h1>
        <p className="mt-1 text-sm text-muted">{t("subtitle")}</p>
      </div>

      {/* Stepper */}
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {stepLabels.map((label, idx) => {
          const stepNumber = (idx + 1) as Step;
          const active = step === stepNumber;
          const done = step > stepNumber || outcome !== null;
          return (
            <li
              key={label}
              className={cn(
                "flex items-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-semibold transition-colors",
                active
                  ? "border-primary bg-primary/10 text-text"
                  : done
                    ? "border-safe/30 bg-safe-soft text-safe"
                    : "border-border bg-card text-muted",
              )}
            >
              <span
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-full text-xs",
                  active
                    ? "brand-gradient text-white"
                    : done
                      ? "bg-safe text-white"
                      : "bg-surface text-muted",
                )}
              >
                {stepNumber}
              </span>
              <span className="truncate">{label}</span>
            </li>
          );
        })}
      </ol>

      {outcome ? (
        <Card className="rounded-xl border-border bg-card shadow-sm">
          <CardContent className="space-y-5 p-8 text-center">
            <span
              className={cn(
                "mx-auto flex size-14 items-center justify-center rounded-full",
                outcome.executed
                  ? "bg-info-soft text-info"
                  : "bg-safe-soft text-safe",
              )}
            >
              {outcome.executed ? (
                <CheckCircle2 className="size-7" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <ShieldCheck className="size-7" strokeWidth={1.75} aria-hidden="true" />
              )}
            </span>

            <div className="space-y-2">
              <h2 className="font-heading text-2xl font-bold text-text">
                {outcome.executed
                  ? t("outcome.executedTitle")
                  : outcome.reported
                    ? t("outcome.reportedTitle")
                    : t("outcome.protectedTitle")}
              </h2>
              <p className="mx-auto max-w-lg text-sm text-muted">
                {outcome.executed
                  ? t("outcome.executedDesc", { amount: formattedAmount })
                  : outcome.reported
                    ? t("outcome.reportedDesc")
                    : t("outcome.protectedDesc")}
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Button
                asChild
                className="brand-gradient min-h-[44px] rounded-md px-5 font-semibold text-white"
              >
                <Link href="/bank">{t("outcome.backDashboard")}</Link>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={resetWizard}
                className="min-h-[44px] border-border bg-surface text-text"
              >
                {t("outcome.newTransfer")}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
          >
            {step === 1 ? (
              <Card className="rounded-xl border-border bg-card shadow-sm">
                <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
                  <CardTitle className="font-heading text-lg font-bold">
                    {t("step1Title")}
                  </CardTitle>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant={beneficiaryMode === "existing" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setBeneficiaryMode("existing")}
                      disabled={beneficiaries.length === 0}
                      className="min-h-[40px]"
                    >
                      <Users className="me-1.5 size-4" strokeWidth={1.75} aria-hidden="true" />
                      <span>{t("existingTab")}</span>
                    </Button>
                    <Button
                      type="button"
                      variant={beneficiaryMode === "new" ? "default" : "outline"}
                      size="sm"
                      onClick={switchToNewBeneficiary}
                      className="min-h-[40px]"
                    >
                      <UserPlus className="me-1.5 size-4" strokeWidth={1.75} aria-hidden="true" />
                      <span>{t("newTab")}</span>
                    </Button>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {beneficiaryMode === "existing" ? (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {beneficiaries.map((b) => {
                        const selected = b.id === selectedBeneficiaryId;
                        return (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => selectExistingBeneficiary(b)}
                            className={cn(
                              "flex min-h-[72px] flex-col items-start justify-between rounded-lg border p-3.5 text-start transition-colors",
                              selected
                                ? "border-primary bg-primary/10"
                                : "border-border bg-surface hover:border-primary/40",
                            )}
                          >
                            <div className="flex w-full items-center justify-between gap-2">
                              <span className="font-semibold text-text">
                                {b.name}
                              </span>
                              {b.isNew ? (
                                <Badge
                                  variant="outline"
                                  className="border-suspicious/40 bg-suspicious-soft text-[11px] font-semibold text-text"
                                >
                                  {t("newBadge")}
                                </Badge>
                              ) : null}
                            </div>
                            <span className="mt-1 font-mono text-xs text-muted">
                              {b.iban}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="new-beneficiary-name">{t("newNameLabel")}</Label>
                        <Input
                          id="new-beneficiary-name"
                          value={newName}
                          onChange={(e) => setNewName(e.target.value)}
                          maxLength={120}
                          placeholder={t("newNamePlaceholder")}
                          className="border-border bg-surface text-text"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="new-beneficiary-iban">{t("newIbanLabel")}</Label>
                        <Input
                          id="new-beneficiary-iban"
                          value={newIban}
                          onChange={(e) => setNewIban(e.target.value)}
                          maxLength={40}
                          placeholder="MA6400000000900900000999"
                          className="border-border bg-surface font-mono text-text"
                        />
                        <p className="text-xs text-muted">{t("fakeIbanHint")}</p>
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end pt-2">
                    <Button
                      type="button"
                      onClick={() => {
                        if (validateStep1()) setStep(2);
                      }}
                      className="brand-gradient min-h-[44px] rounded-md px-5 font-semibold text-white"
                    >
                      <span>{t("nextButton")}</span>
                      <ArrowRight
                        className="ms-2 size-4 rtl:rotate-180"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : null}

            {step === 2 ? (
              <Card className="rounded-xl border-border bg-card shadow-sm">
                <CardHeader>
                  <CardTitle className="font-heading text-lg font-bold">
                    {t("step2Title")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="space-y-2">
                    <Label>{t("sourceAccountLabel")}</Label>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {accounts.map((acc) => {
                        const selected = acc.id === accountId;
                        return (
                          <button
                            key={acc.id}
                            type="button"
                            onClick={() => setAccountId(acc.id)}
                            className={cn(
                              "rounded-lg border p-3.5 text-start transition-colors",
                              selected
                                ? "border-primary bg-primary/10"
                                : "border-border bg-surface hover:border-primary/40",
                            )}
                          >
                            <p className="text-sm font-semibold text-text">
                              {acc.type}
                            </p>
                            <p className="mt-1 font-heading text-lg font-bold tabular-nums text-text">
                              {new Intl.NumberFormat(numberLocale, {
                                style: "currency",
                                currency: acc.currency,
                              }).format(acc.balance)}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="transfer-amount">{t("amountLabel")}</Label>
                    <Input
                      id="transfer-amount"
                      type="number"
                      min="1"
                      step="1"
                      value={amountInput}
                      onChange={(e) => setAmountInput(e.target.value)}
                      className="border-border bg-surface font-heading text-xl font-bold tabular-nums text-text"
                    />
                    <div className="flex flex-wrap gap-2 pt-1">
                      {[250, 1000, 4500, 9000].map((preset) => (
                        <Button
                          key={preset}
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setAmountInput(String(preset))}
                          className="min-h-[36px] rounded-full border-border bg-surface text-xs text-text"
                        >
                          {preset.toLocaleString(numberLocale)} MAD
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-between pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setStep(1)}
                      className="min-h-[44px] border-border bg-surface text-text"
                    >
                      <ArrowLeft
                        className="me-2 size-4 rtl:rotate-180"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span>{t("backButton")}</span>
                    </Button>
                    <Button
                      type="button"
                      onClick={() => {
                        if (validateStep2()) setStep(3);
                      }}
                      className="brand-gradient min-h-[44px] rounded-md px-5 font-semibold text-white"
                    >
                      <span>{t("nextButton")}</span>
                      <ArrowRight
                        className="ms-2 size-4 rtl:rotate-180"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : null}

            {step === 3 ? (
              <Card className="rounded-xl border-border bg-card shadow-sm">
                <CardHeader>
                  <CardTitle className="font-heading text-lg font-bold">
                    {t("step3Title")}
                  </CardTitle>
                  <p className="text-sm text-muted">{t("step3Subtitle")}</p>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="transfer-note">{t("reasonLabel")}</Label>
                    <Textarea
                      id="transfer-note"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      maxLength={240}
                      rows={3}
                      placeholder={t("reasonPlaceholder")}
                      className="resize-none border-border bg-surface text-text"
                    />
                  </div>

                  <div className="space-y-2.5">
                    <p className="text-sm font-semibold text-text">
                      {t("contextTitle")}
                    </p>
                    <p className="text-xs text-muted">{t("contextSubtitle")}</p>
                    <div className="flex flex-wrap gap-2">
                      {contextItems.map((item) => {
                        const active = contextFlags[item.key];
                        return (
                          <button
                            key={item.key}
                            type="button"
                            aria-pressed={active}
                            onClick={() => toggleFlag(item.key)}
                            className={cn(
                              "min-h-[44px] rounded-full border px-4 py-2 text-xs font-semibold transition-colors",
                              active
                                ? "border-dangerous bg-dangerous-soft text-dangerous"
                                : "border-border bg-surface text-text hover:border-primary/40",
                            )}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex justify-between pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setStep(2)}
                      className="min-h-[44px] border-border bg-surface text-text"
                    >
                      <ArrowLeft
                        className="me-2 size-4 rtl:rotate-180"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span>{t("backButton")}</span>
                    </Button>
                    <Button
                      type="button"
                      disabled={checkingGuard}
                      onClick={() => void runGuardAndReview()}
                      className="brand-gradient min-h-[44px] rounded-md px-5 font-semibold text-white"
                    >
                      {checkingGuard ? (
                        <Loader2
                          className="me-2 size-4 animate-spin"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      ) : (
                        <ShieldCheck
                          className="me-2 size-4"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      )}
                      <span>
                        {checkingGuard ? t("checkingGuard") : t("runGuardCta")}
                      </span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : null}

            {step === 4 && guardResult ? (
              <Card className="rounded-xl border-border bg-card shadow-sm">
                <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle className="font-heading text-lg font-bold">
                      {t("step4Title")}
                    </CardTitle>
                    <p className="mt-1 text-xs text-muted">
                      {beneficiaryMode === "existing"
                        ? selectedBeneficiary?.name
                        : newName}{" "}
                      · {formattedAmount}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setStep(3)}
                    className="min-h-[36px] text-xs text-muted"
                  >
                    {t("editTransfer")}
                  </Button>
                </CardHeader>

                <CardContent className="space-y-5">
                  {guardResult.fallback ? (
                    <div className="flex items-start gap-2 rounded-md border border-info/30 bg-info-soft p-3 text-xs text-text">
                      <Info
                        className="mt-0.5 size-4 shrink-0 text-info"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span>{t("fallbackNotice")}</span>
                    </div>
                  ) : null}

                  <RiskGauge
                    score={guardResult.riskScore}
                    level={guardResult.verdict}
                    levelLabel={t(`verdicts.${guardResult.verdict}.badge`)}
                    scoreLabel={t("guardScoreLabel")}
                    subtitle={t(`verdicts.${guardResult.verdict}.headline`)}
                  />

                  {guardResult.reasons.length > 0 ? (
                    <div className="space-y-2 rounded-lg border border-border bg-surface p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                        {t("reasonsTitle")}
                      </p>
                      <ul className="space-y-1.5 text-sm text-text">
                        {guardResult.reasons.map((reason, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <ShieldAlert
                              className="mt-0.5 size-4 shrink-0 text-primary"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                            <span>{reason}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {guardResult.verdict !== "SAFE" ? (
                    <ReflexPanel
                      steps={guardResult.reflexSteps}
                      officialContactUrl={officialContactUrl}
                    />
                  ) : null}

                  {guardResult.verdict === "DANGEROUS" && cooldownLeft > 0 ? (
                    <div
                      aria-live="polite"
                      className="flex items-center gap-3 rounded-lg border border-dangerous/30 bg-dangerous-soft p-4 text-sm text-text"
                    >
                      <Clock
                        className="size-5 shrink-0 text-dangerous"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span>
                        {t("coolingOffNotice", { seconds: cooldownLeft })}
                      </span>
                    </div>
                  ) : null}

                  {/* Verdict-specific action buttons */}
                  {guardResult.verdict === "SAFE" ? (
                    <div className="flex flex-wrap justify-end gap-3 pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        disabled={submittingDecision}
                        onClick={() => void submitTransferDecision("CANCELLED")}
                        className="min-h-[44px] border-border bg-surface text-text"
                      >
                        {t("actions.cancel")}
                      </Button>
                      <Button
                        type="button"
                        disabled={submittingDecision}
                        onClick={() => void submitTransferDecision("PROCEEDED")}
                        className="brand-gradient min-h-[44px] rounded-md px-6 font-semibold text-white"
                      >
                        {submittingDecision ? (
                          <Loader2
                            className="me-2 size-4 animate-spin"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        ) : null}
                        <span>{t("actions.confirmGreen")}</span>
                      </Button>
                    </div>
                  ) : null}

                  {guardResult.verdict === "SUSPICIOUS" ? (
                    <div className="flex flex-wrap justify-between gap-3 pt-2">
                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          disabled={submittingDecision}
                          onClick={() => void submitTransferDecision("CANCELLED")}
                          className="min-h-[44px] border-border bg-surface text-text"
                        >
                          {t("actions.cancel")}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          disabled={submittingDecision}
                          onClick={() => {
                            window.open(
                              officialContactUrl,
                              "_blank",
                              "noopener,noreferrer",
                            );
                            void submitTransferDecision("VERIFIED_FIRST");
                          }}
                          className="min-h-[44px] border-suspicious/50 bg-suspicious-soft text-text"
                        >
                          <ExternalLink
                            className="me-2 size-4"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                          <span>{t("actions.verifyOfficial")}</span>
                        </Button>
                      </div>
                      <Button
                        type="button"
                        disabled={submittingDecision}
                        onClick={() => setStepUpOpen(true)}
                        className="min-h-[44px] border border-border bg-card text-text hover:bg-surface"
                      >
                        {t("actions.proceedAnyway")}
                      </Button>
                    </div>
                  ) : null}

                  {guardResult.verdict === "DANGEROUS" ? (
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          disabled={submittingDecision}
                          onClick={() => void submitTransferDecision("CANCELLED")}
                          className="brand-gradient min-h-[44px] rounded-md px-5 font-semibold text-white"
                        >
                          {t("actions.cancelSafe")}
                        </Button>

                        <Button
                          type="button"
                          variant="outline"
                          disabled={submittingDecision}
                          onClick={() => {
                            window.open(
                              officialContactUrl,
                              "_blank",
                              "noopener,noreferrer",
                            );
                            void submitTransferDecision("VERIFIED_FIRST");
                          }}
                          className="min-h-[44px] border-border bg-surface text-text"
                        >
                          <ExternalLink
                            className="me-2 size-4"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                          <span>{t("actions.verifyOfficial")}</span>
                        </Button>

                        <Button
                          type="button"
                          variant="outline"
                          disabled={submittingDecision}
                          onClick={() =>
                            void submitTransferDecision("CANCELLED", true)
                          }
                          className="min-h-[44px] border-dangerous/40 bg-dangerous-soft text-dangerous"
                        >
                          <Flag
                            className="me-2 size-4"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                          <span>{t("actions.reportAttempt")}</span>
                        </Button>
                      </div>

                      <Button
                        type="button"
                        variant="ghost"
                        disabled={submittingDecision || cooldownLeft > 0}
                        onClick={() => setStepUpOpen(true)}
                        className="min-h-[44px] text-xs text-muted hover:text-dangerous"
                      >
                        {cooldownLeft > 0
                          ? t("actions.proceedLocked", { seconds: cooldownLeft })
                          : t("actions.proceedAnyway")}
                      </Button>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            ) : null}
          </motion.div>
        </AnimatePresence>
      )}

      <StepUpModal
        open={stepUpOpen}
        onOpenChange={setStepUpOpen}
        suspiciousBehaviorCount={
          Object.values(contextFlags).filter(Boolean).length
        }
        enrolledDeviceHash={enrolledDeviceHash}
        onComplete={(res) => {
          if (res.outcome === "BLOCKED") {
            toast.error(t("errors.stepUpBlocked"));
            return;
          }
          void submitTransferDecision("PROCEEDED");
        }}
      />
    </div>
  );
}
