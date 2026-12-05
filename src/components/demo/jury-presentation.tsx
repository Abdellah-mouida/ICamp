"use client";

import {
  ArrowLeft,
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  Fingerprint,
  Link2,
  Maximize2,
  Minimize2,
  NotebookText,
  Pause,
  PhoneCall,
  PhoneOff,
  Play,
  QrCode,
  RotateCcw,
  ScanFace,
  ShieldAlert,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import QRCode from "qrcode";
import { type ReactElement, useCallback, useEffect, useMemo, useState } from "react";
import { ClueChip } from "@/components/shared/clue-chip";
import { MandatoryNotices } from "@/components/shared/mandatory-notices";
import { PhoneFrame } from "@/components/shared/phone-frame";
import { SponsorLogos } from "@/components/shared/sponsor-logos";
import { TrafficLight } from "@/components/shared/traffic-light";
import { ReflexPanel } from "@/components/shield/reflex-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LocaleSwitcher } from "@/components/ui/locale-switcher";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import {
  CALL_SCRIPT_FIXTURES,
  LINK_FIXTURES,
  QR_FIXTURES,
  SMS_FIXTURES,
} from "@/fixtures";
import { Link } from "@/i18n/navigation";
import {
  findGoldenCallResult,
  findGoldenLinkResult,
  findGoldenSmsResult,
} from "@/lib/ai/golden";
import type { UnifiedRiskLevel } from "@/lib/ai/schemas";
import type { TeamMemberItem } from "@/lib/team";
import { cn } from "@/lib/utils";

interface JuryPresentationProps {
  teamMembers: TeamMemberItem[];
}

const TOTAL_STEPS = 8;
const TIMER_TOTAL_SECONDS = 180;

const FRENCH_SPEAKER_NOTES: string[] = [
  "Slide 1 (0:00–0:20) — Bonjour au jury ! Voici Vigilance IA : un assistant intégré à la banque mobile pour aider le client à reconnaître une arnaque et adopter le bon réflexe avant d'agir.",
  "Slide 2 (0:20–0:45) — Situation réelle : un SMS alarmiste arrive. Vigilance IA surligne les indices un par un : urgence artificielle, menace de blocage, lien non officiel.",
  "Slide 3 (0:45–1:10) — Avant d'ouvrir le lien, Mou3ayin Lien & QR l'analyse localement sans jamais l'ouvrir (zéro SSRF). Le feu passe au Rouge sur le domaine sosie banqve-demo.",
  "Slide 4 (1:10–1:30) — Pour un QR code inconnu, Mou3ayin décode la charge utile (ici un SMS pré-rempli) et passe au feu Orange pour inciter à la prudence.",
  "Slide 5 (1:30–1:55) — Si un faux conseiller appelle, Gardien de l'appel (simulation) repère la demande de code OTP en temps réel et affiche l'alerte plein écran.",
  "Slide 6 (1:55–2:20) — AI Coach Bancaire s'adapte au profil (Senior, Étudiant, Entrepreneur) et déclenche une double vérification simulée : Face ID + Empreinte numérique de l'appareil.",
  "Slide 7 (2:20–2:45) — Partout, le même réflexe clair : STOP → VÉRIFIER → SIGNALER, accompagné des deux phrases d'usage responsable obligatoires.",
  "Slide 8 (2:45–3:00) — Merci à INJAZ Maroc, à la Fondation Attijariwafa bank et à iCamp. Voici l'équipe 15 — nous sommes prêts pour vos questions !",
];

function formatTimer(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function toClueSeverity(level: UnifiedRiskLevel): "high" | "medium" | "info" {
  if (level === "DANGEROUS") return "high";
  if (level === "SUSPICIOUS") return "medium";
  return "info";
}

export function JuryPresentation({
  teamMembers,
}: JuryPresentationProps): ReactElement {
  const t = useTranslations("juryMode");
  const tBrand = useTranslations("brand");
  const tDemo = useTranslations("demo");
  const tMandatory = useTranslations("mandatory");
  const locale = useLocale() as "fr" | "en" | "ar";

  const [step, setStep] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(TIMER_TOTAL_SECONDS);
  const [autoplay, setAutoplay] = useState(false);
  const [showNotes, setShowNotes] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [smsCluePhase, setSmsCluePhase] = useState(3);

  const trafficLabels = useMemo(
    () => ({
      safe: tDemo("riskLevels.safe"),
      suspicious: tDemo("riskLevels.suspicious"),
      dangerous: tDemo("riskLevels.dangerous"),
    }),
    [tDemo],
  );

  // Golden fixtures (100% offline, instant)
  const smsFixture = useMemo(
    () =>
      SMS_FIXTURES.find((s) => s.expectedLevel === "DANGEROUS" && s.locale === "fr") ??
      SMS_FIXTURES[0],
    [],
  );
  const smsGolden = useMemo(
    () => findGoldenSmsResult(smsFixture.text, locale),
    [smsFixture, locale],
  );

  const linkFixture = useMemo(
    () =>
      LINK_FIXTURES.find((l) => l.url.includes("banqve-demo.example")) ??
      LINK_FIXTURES.find((l) => l.expectedLevel === "DANGEROUS") ??
      LINK_FIXTURES[0],
    [],
  );
  const linkGolden = useMemo(
    () => findGoldenLinkResult(linkFixture.url, "link", locale),
    [linkFixture, locale],
  );

  const qrFixture = useMemo(
    () =>
      QR_FIXTURES.find((q) => q.expectedLevel === "SUSPICIOUS") ??
      QR_FIXTURES[0],
    [],
  );
  const qrGolden = useMemo(
    () => findGoldenLinkResult(qrFixture.payload, "qr", locale),
    [qrFixture, locale],
  );

  const callFixture = useMemo(
    () =>
      CALL_SCRIPT_FIXTURES.find((c) => c.id === "call-fake-advisor-otp") ??
      CALL_SCRIPT_FIXTURES[0],
    [],
  );
  const callGolden = useMemo(
    () => findGoldenCallResult(callFixture.id, locale),
    [callFixture, locale],
  );

  useEffect(() => {
    let active = true;
    void QRCode.toDataURL(qrFixture.payload, {
      width: 220,
      margin: 1,
      color: { dark: "#2B2F36", light: "#FFFFFF" },
    }).then((url) => {
      if (active) setQrDataUrl(url);
    });
    return () => {
      active = false;
    };
  }, [qrFixture.payload]);

  // Step 2 SMS progressive clue highlight
  useEffect(() => {
    if (step !== 1) return;
    const t0 = setTimeout(() => setSmsCluePhase(1), 0);
    const t1 = setTimeout(() => setSmsCluePhase(2), 550);
    const t2 = setTimeout(() => setSmsCluePhase(3), 1100);
    return () => {
      clearTimeout(t0);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [step]);

  // 3-minute timer
  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // Optional autoplay (22s per slide ≈ 3 min)
  useEffect(() => {
    if (!autoplay) return;
    const id = setInterval(() => {
      setStep((prev) => (prev < TOTAL_STEPS - 1 ? prev + 1 : prev));
    }, 22_000);
    return () => clearInterval(id);
  }, [autoplay]);

  const goNext = useCallback(() => {
    setStep((prev) => Math.min(TOTAL_STEPS - 1, prev + 1));
  }, []);

  const goPrev = useCallback(() => {
    setStep((prev) => Math.max(0, prev - 1));
  }, []);

  const handleReset = useCallback(() => {
    setStep(0);
    setSecondsLeft(TIMER_TOTAL_SECONDS);
    setAutoplay(false);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (typeof document === "undefined") return;
    if (!document.fullscreenElement) {
      document.documentElement
        .requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch(() => setIsFullscreen(false));
    } else {
      document
        .exitFullscreen()
        .then(() => setIsFullscreen(false))
        .catch(() => setIsFullscreen(false));
    }
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent): void {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea") return;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === " ") {
        if (tag !== "button" && tag !== "a") {
          e.preventDefault();
          goNext();
        }
      } else if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        setShowNotes((prev) => !prev);
      } else if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        handleReset();
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        toggleFullscreen();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev, handleReset, toggleFullscreen]);

  const progressPct = Math.round(((step + 1) / TOTAL_STEPS) * 100);

  return (
    <div className="flex min-h-screen flex-col bg-bg text-text">
      {/* Top Control Bar */}
      <header className="sticky top-0 z-30 border-b border-border bg-bg/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <Button asChild variant="ghost" size="sm" className="min-h-[40px] rounded-xl text-xs">
              <Link href="/demo">
                <ArrowLeft className="me-1.5 size-4 rtl:rotate-180" strokeWidth={1.75} aria-hidden="true" />
                {t("exitButton")}
              </Link>
            </Button>
            <Badge className="rounded-full bg-info-soft px-3 py-1 text-[11px] font-semibold text-info">
              {tBrand("demoBadge")}
            </Badge>
            <Badge variant="outline" className="border-border bg-card text-xs font-bold tabular-nums">
              {step + 1} / {TOTAL_STEPS}
            </Badge>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge
              data-testid="jury-timer"
              className={cn(
                "gap-1.5 rounded-full px-3 py-1 text-xs font-bold tabular-nums",
                secondsLeft <= 30
                  ? "bg-dangerous-soft text-dangerous"
                  : "border border-border bg-card text-text",
              )}
            >
              <Clock className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
              {formatTimer(secondsLeft)}
            </Badge>

            <Button
              type="button"
              variant={autoplay ? "default" : "outline"}
              size="sm"
              onClick={() => setAutoplay((v) => !v)}
              className="min-h-[40px] rounded-xl text-xs"
            >
              {autoplay ? (
                <Pause className="me-1.5 size-3.5" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Play className="me-1.5 size-3.5" strokeWidth={1.75} aria-hidden="true" />
              )}
              {autoplay ? t("pauseAuto") : t("startAuto")}
            </Button>

            <Button
              type="button"
              variant={showNotes ? "default" : "outline"}
              size="sm"
              onClick={() => setShowNotes((v) => !v)}
              className="min-h-[40px] rounded-xl text-xs"
            >
              <NotebookText className="me-1.5 size-3.5" strokeWidth={1.75} aria-hidden="true" />
              {t("notesToggle")}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleReset}
              aria-label={t("resetButton")}
              className="min-h-[40px] rounded-xl text-xs"
            >
              <RotateCcw className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={toggleFullscreen}
              aria-label={t("fullscreenButton")}
              className="min-h-[40px] rounded-xl text-xs"
            >
              {isFullscreen ? (
                <Minimize2 className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Maximize2 className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
              )}
            </Button>

            <LocaleSwitcher />
            <ThemeToggle />
          </div>
        </div>

        <div className="h-1 w-full bg-surface">
          <div
            className="brand-gradient h-full transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* Main Slide Canvas */}
      <main id="main-content" className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">
            {t(`steps.s${step + 1}.kicker`)}
          </p>
          <span className="text-xs text-muted">{t("offlineReadyBadge")}</span>
        </div>

        <h1 className="font-heading text-2xl font-bold tracking-tight text-text sm:text-4xl">
          {t(`steps.s${step + 1}.title`)}
        </h1>

        {step === 0 ? (
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <p className="text-lg leading-relaxed text-muted">
                {t("steps.s1.desc")}
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-border bg-card p-4">
                  <Link2 className="mb-2 size-5 text-primary" strokeWidth={1.75} aria-hidden="true" />
                  <p className="font-heading text-sm font-bold text-text">Mou3ayin Lien & QR</p>
                </div>
                <div className="rounded-2xl border border-border bg-card p-4">
                  <PhoneCall className="mb-2 size-5 text-accent-foreground" strokeWidth={1.75} aria-hidden="true" />
                  <p className="font-heading text-sm font-bold text-text">Gardien de l&apos;appel</p>
                </div>
                <div className="rounded-2xl border border-border bg-card p-4">
                  <Bot className="mb-2 size-5 text-info" strokeWidth={1.75} aria-hidden="true" />
                  <p className="font-heading text-sm font-bold text-text">AI Coach Bancaire</p>
                </div>
              </div>
              <SponsorLogos size="md" />
            </div>
            <div className="flex justify-center lg:col-span-5">
              <PhoneFrame badgeText={tBrand("demoBadge")}>
                <div className="flex flex-col items-center justify-center gap-4 py-8 text-center">
                  <div className="brand-gradient flex size-16 items-center justify-center rounded-3xl text-white shadow-md">
                    <ShieldCheck className="size-8" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <p className="font-heading text-xl font-bold text-text">Vigilance IA</p>
                  <p className="text-xs text-muted">{t("steps.s1.slogan")}</p>
                  <TrafficLight state="SAFE" labels={trafficLabels} />
                </div>
              </PhoneFrame>
            </div>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="flex justify-center lg:col-span-5">
              <PhoneFrame badgeText="SMS">
                <div className="space-y-4">
                  <div className="rounded-2xl border border-border bg-surface p-3.5 text-sm leading-relaxed text-text">
                    {smsFixture.text}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <ClueChip
                      label={t("steps.s2.clue1")}
                      severity="high"
                      active={smsCluePhase >= 1}
                    />
                    <ClueChip
                      label={t("steps.s2.clue2")}
                      severity="high"
                      active={smsCluePhase >= 2}
                    />
                    <ClueChip
                      label={t("steps.s2.clue3")}
                      severity="high"
                      active={smsCluePhase >= 3}
                    />
                  </div>
                </div>
              </PhoneFrame>
            </div>
            <div className="space-y-4 lg:col-span-7">
              <TrafficLight state="DANGEROUS" labels={trafficLabels} />
              {smsGolden?.whatTheyWant ? (
                <p className="text-sm text-muted">{smsGolden.whatTheyWant}</p>
              ) : null}
              <ReflexPanel
                steps={smsGolden?.recommendedReflex ?? []}
                showMandatoryNotices
              />
            </div>
          </div>
        ) : null}

        {step === 2 && linkGolden ? (
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <Card className="rounded-3xl border-border bg-card shadow-sm lg:col-span-6">
              <CardContent className="space-y-4 p-6">
                <Badge className="bg-info-soft text-xs font-semibold text-info">
                  {t("steps.s3.staticBadge")}
                </Badge>
                <div className="break-all rounded-2xl border border-border bg-surface p-4 font-mono text-sm leading-relaxed">
                  {linkGolden.segments.map((seg, i) => (
                    <span
                      key={i}
                      className={cn(
                        seg.risk === "DANGEROUS" &&
                          "mx-0.5 rounded bg-dangerous-soft px-1.5 py-0.5 font-bold text-dangerous",
                        seg.risk === "SUSPICIOUS" &&
                          "mx-0.5 rounded bg-suspicious-soft px-1.5 py-0.5 font-bold text-suspicious",
                      )}
                    >
                      {seg.text}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  {linkGolden.clues.map((clue) => (
                    <ClueChip
                      key={clue.id}
                      label={clue.label}
                      severity={toClueSeverity(clue.severity)}
                      active
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
            <div className="space-y-4 lg:col-span-6">
              <TrafficLight state={linkGolden.riskLevel} labels={trafficLabels} />
              <p className="text-sm text-muted">{linkGolden.summary}</p>
              <ReflexPanel
                steps={linkGolden.recommendedReflex}
                showMandatoryNotices
              />
            </div>
          </div>
        ) : null}

        {step === 3 && qrGolden ? (
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <Card className="rounded-3xl border-border bg-card shadow-sm lg:col-span-5">
              <CardContent className="flex flex-col items-center gap-4 p-6 text-center">
                <Badge variant="outline" className="border-border bg-surface text-xs">
                  <QrCode className="me-1.5 size-3.5 text-primary" strokeWidth={1.75} aria-hidden="true" />
                  {qrFixture.label[locale]}
                </Badge>
                {qrDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={qrDataUrl}
                    alt={qrFixture.label[locale]}
                    width={220}
                    height={220}
                    className="rounded-2xl border border-border bg-white p-2"
                  />
                ) : null}
                <p className="break-all font-mono text-xs text-muted">
                  {qrFixture.payload}
                </p>
              </CardContent>
            </Card>
            <div className="space-y-4 lg:col-span-7">
              <TrafficLight state={qrGolden.riskLevel} labels={trafficLabels} />
              <p className="text-sm text-muted">{qrGolden.summary}</p>
              <div className="flex flex-wrap gap-2">
                {qrGolden.clues.map((clue) => (
                  <ClueChip
                    key={clue.id}
                    label={clue.label}
                    severity={toClueSeverity(clue.severity)}
                    active
                  />
                ))}
              </div>
              <ReflexPanel steps={qrGolden.recommendedReflex} showMandatoryNotices />
            </div>
          </div>
        ) : null}

        {step === 4 && callGolden ? (
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="flex justify-center lg:col-span-5">
              <PhoneFrame badgeText={t("steps.s5.simBadge")}>
                <div className="space-y-3">
                  <div className="flex items-center justify-between rounded-2xl border border-dangerous/30 bg-dangerous-soft p-3">
                    <span className="text-xs font-bold text-dangerous">
                      {t("steps.s5.unverifiedCaller")}
                    </span>
                    <PhoneCall className="size-4 text-dangerous" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <div className="space-y-2">
                    {callFixture.lines.slice(0, 3).map((line, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-border bg-surface px-3 py-2 text-xs text-text"
                      >
                        <span className="font-bold">
                          {line.speaker === "caller" ? t("steps.s5.callerLabel") : t("steps.s5.clientLabel")}:{" "}
                        </span>
                        {line.text[locale]}
                      </div>
                    ))}
                  </div>
                  <div className="rounded-2xl border-2 border-dangerous bg-dangerous p-3.5 text-center text-white">
                    <p className="font-heading text-sm font-bold">
                      {t("steps.s5.alertOverlay")}
                    </p>
                  </div>
                </div>
              </PhoneFrame>
            </div>
            <div className="space-y-4 lg:col-span-7">
              <TrafficLight state={callGolden.riskLevel} labels={trafficLabels} />
              <p className="text-sm text-muted">{callGolden.summary}</p>
              <div className="flex flex-wrap gap-2">
                <Badge className="bg-dangerous text-white">
                  <PhoneOff className="me-1.5 size-3.5" strokeWidth={1.75} aria-hidden="true" />
                  {t("steps.s5.hangUp")}
                </Badge>
                <Badge variant="outline" className="border-border bg-card text-text">
                  <ShieldAlert className="me-1.5 size-3.5 text-primary" strokeWidth={1.75} aria-hidden="true" />
                  {t("steps.s5.report")}
                </Badge>
              </div>
              <ReflexPanel steps={callGolden.recommendedReflex} showMandatoryNotices />
            </div>
          </div>
        ) : null}

        {step === 5 ? (
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="rounded-3xl border-border bg-card shadow-sm">
              <CardContent className="space-y-4 p-6">
                <Badge className="bg-info-soft text-xs font-semibold text-info">
                  {tMandatory("simulationLabel")}
                </Badge>
                <div className="flex items-center gap-3">
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-info/10 text-info">
                    <ScanFace className="size-6" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-heading text-lg font-bold text-text">
                      {t("steps.s6.faceTitle")}
                    </p>
                    <p className="text-xs text-muted">{t("steps.s6.faceDesc")}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Fingerprint className="size-6" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-heading text-lg font-bold text-text">
                      {t("steps.s6.fpTitle")}
                    </p>
                    <p className="text-xs text-muted">{t("steps.s6.fpDesc")}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="rounded-3xl border-border bg-card shadow-sm">
              <CardContent className="space-y-4 p-6">
                <div className="flex items-center justify-between">
                  <p className="font-heading text-base font-bold text-text">
                    {t("steps.s6.personaTitle")}
                  </p>
                  <Badge className="bg-safe-soft text-safe">
                    <CheckCircle2 className="me-1.5 size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    {t("steps.s6.verifiedBadge")}
                  </Badge>
                </div>
                <p className="text-sm leading-relaxed text-muted">
                  {t("steps.s6.personaDesc")}
                </p>
                <MandatoryNotices />
              </CardContent>
            </Card>
          </div>
        ) : null}

        {step === 6 ? (
          <div className="space-y-6">
            <ReflexPanel
              steps={[
                { phase: "STOP", action: t("steps.s7.stop") },
                { phase: "VERIFY", action: t("steps.s7.verify") },
                { phase: "REPORT", action: t("steps.s7.report") },
              ]}
              showMandatoryNotices
            />
            <MandatoryNotices />
          </div>
        ) : null}

        {step === 7 ? (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {teamMembers.length > 0 ? (
                teamMembers.map((member) => (
                  <Card key={member.id} className="rounded-3xl border-border bg-card shadow-sm">
                    <CardContent className="space-y-2 p-5">
                      <div className="flex items-center gap-3">
                        <div className="brand-gradient flex size-10 items-center justify-center rounded-xl text-sm font-bold text-white">
                          {member.fullName.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-heading text-sm font-bold text-text">
                            {member.fullName}
                          </p>
                          <p className="text-xs font-medium text-primary">{member.role}</p>
                        </div>
                      </div>
                      <p className="text-xs leading-relaxed text-muted">{member.bio}</p>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Card className="rounded-3xl border-border bg-card shadow-sm sm:col-span-2 lg:col-span-3">
                  <CardContent className="flex items-center gap-3 p-6">
                    <Users className="size-6 text-primary" strokeWidth={1.75} aria-hidden="true" />
                    <div>
                      <p className="font-heading text-base font-bold text-text">
                        Innovation Camp · Team 15
                      </p>
                      <p className="text-xs text-muted">{t("steps.s8.teamFallback")}</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border bg-card p-6">
              <SponsorLogos size="md" />
              <div className="flex flex-wrap gap-3">
                <Button asChild variant="outline" className="min-h-[44px] rounded-xl">
                  <Link href="/projet">{t("steps.s8.projetBtn")}</Link>
                </Button>
                <Button asChild className="brand-gradient min-h-[44px] rounded-xl text-white">
                  <Link href="/demo">{t("steps.s8.demoBtn")}</Link>
                </Button>
              </div>
            </div>
          </div>
        ) : null}

        {showNotes ? (
          <div className="rounded-2xl border border-info/30 bg-info-soft p-4 text-sm text-text">
            <p className="mb-1 text-xs font-bold uppercase tracking-wide text-info">
              {t("speakerNotesHeader")}
            </p>
            <p className="leading-relaxed">{FRENCH_SPEAKER_NOTES[step]}</p>
          </div>
        ) : null}
      </main>

      {/* Bottom Step Controls */}
      <footer className="border-t border-border bg-card/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Button
            type="button"
            variant="outline"
            disabled={step === 0}
            onClick={goPrev}
            className="min-h-[44px] rounded-xl px-4 font-semibold"
          >
            <ArrowLeft className="me-1.5 size-4 rtl:rotate-180" strokeWidth={1.75} aria-hidden="true" />
            {t("prevButton")}
          </Button>

          <div className="flex items-center gap-2" role="tablist" aria-label={t("stepsNavLabel")}>
            {Array.from({ length: TOTAL_STEPS }, (_, idx) => (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={step === idx}
                aria-label={`${t("stepWord")} ${idx + 1}`}
                onClick={() => setStep(idx)}
                className={cn(
                  "h-2.5 rounded-full transition-all",
                  step === idx
                    ? "w-8 bg-primary"
                    : "w-2.5 bg-border hover:bg-muted",
                )}
              />
            ))}
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-muted md:inline">
              {t("shortcutsHint")}
            </span>
            <Button
              type="button"
              disabled={step === TOTAL_STEPS - 1}
              onClick={goNext}
              className="brand-gradient min-h-[44px] rounded-xl px-5 font-semibold text-white"
            >
              {t("nextButton")}
              <ArrowRight className="ms-1.5 size-4 rtl:rotate-180" strokeWidth={1.75} aria-hidden="true" />
            </Button>
          </div>
        </div>
      </footer>
    </div>
  );
}
