"use client";

import {
  AlertTriangle,
  Ban,
  BookmarkCheck,
  CheckCircle2,
  Flag,
  ImagePlus,
  Info,
  Loader2,
  MessageSquareHeart,
  PhoneCall,
  ScanSearch,
  ShieldAlert,
  Trash2,
  Upload,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { type ChangeEvent, type FormEvent, type ReactElement, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { ReflexPanel } from "@/components/shield/reflex-panel";
import { RiskBadge } from "@/components/shield/risk-badge";
import { RiskGauge } from "@/components/shield/risk-gauge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { AiChannel, AnalysisResult } from "@/lib/ai/schemas";
import { cn } from "@/lib/utils";

const MAX_LENGTH = 4000;
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);

interface AnalyzeApiResponse extends AnalysisResult {
  source: "ai" | "heuristics";
  fallback: boolean;
  redactedInput: string;
  maskedItems: string[];
  matchedSignals: string[];
  matchedPhrases?: string[];
  analysisId?: string;
}

interface ScamAnalyzerProps {
  officialContactUrl: string;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function HighlightedMessage({
  text,
  phrases,
}: {
  text: string;
  phrases: string[];
}): ReactElement {
  const uniquePhrases = useMemo(
    () =>
      Array.from(
        new Set(
          phrases
            .map((p) => p.trim())
            .filter((p) => p.length >= 2),
        ),
      ).sort((a, b) => b.length - a.length),
    [phrases],
  );

  if (!text.trim() || uniquePhrases.length === 0) {
    return <p className="whitespace-pre-wrap text-sm leading-relaxed text-text">{text}</p>;
  }

  const pattern = new RegExp(`(${uniquePhrases.map(escapeRegExp).join("|")})`, "gi");
  const parts = text.split(pattern);

  return (
    <p className="whitespace-pre-wrap text-sm leading-relaxed text-text">
      {parts.map((part, idx) => {
        const isMatch = uniquePhrases.some(
          (phrase) => phrase.toLowerCase() === part.toLowerCase(),
        );
        if (isMatch) {
          return (
            <mark
              key={`${idx}-${part}`}
              className="rounded bg-dangerous-soft px-1 py-0.5 font-semibold text-dangerous underline decoration-dangerous/60 decoration-wavy underline-offset-2"
            >
              {part}
            </mark>
          );
        }
        return <span key={`${idx}-${part.slice(0, 8)}`}>{part}</span>;
      })}
    </p>
  );
}

export function ScamAnalyzer({
  officialContactUrl,
}: ScamAnalyzerProps): ReactElement {
  const t = useTranslations("shieldPage");
  const tDemo = useTranslations("demo");
  const locale = useLocale() as "fr" | "en" | "ar";
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [channel, setChannel] = useState<AiChannel>("SMS");
  const [message, setMessage] = useState<string>("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [result, setResult] = useState<AnalyzeApiResponse | null>(null);
  const [analyzedText, setAnalyzedText] = useState<string>("");
  const [reporting, setReporting] = useState<boolean>(false);
  const [reported, setReported] = useState<boolean>(false);
  const [savedNotice, setSavedNotice] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function handleChannelChange(next: string): void {
    const valid: AiChannel[] = ["SMS", "EMAIL", "WHATSAPP", "CALL", "URL"];
    if (valid.includes(next as AiChannel)) {
      setChannel(next as AiChannel);
    }
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>): void {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_MIME.has(file.type)) {
      toast.error(t("imageInvalidType"));
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error(t("imageTooLarge"));
      return;
    }

    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
    setImageFile(file);
    setImagePreviewUrl(URL.createObjectURL(file));
  }

  function removeImage(): void {
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
    setImageFile(null);
    setImagePreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function runAnalyze(e: FormEvent): Promise<void> {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed && !imageFile) {
      setErrorMsg(t("emptyInputError"));
      return;
    }

    setErrorMsg(null);
    setAnalyzing(true);
    setReported(false);
    setSavedNotice(false);

    try {
      let response: Response;
      if (imageFile) {
        const formData = new FormData();
        formData.append("message", trimmed);
        formData.append("channel", channel);
        formData.append("locale", locale);
        formData.append("image", imageFile);
        response = await fetch("/api/ai/analyze", {
          method: "POST",
          body: formData,
        });
      } else {
        response = await fetch("/api/ai/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: trimmed,
            channel,
            locale,
          }),
        });
      }

      if (!response.ok) {
        const errPayload = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(errPayload.error ?? t("analyzeError"));
      }

      const payload = (await response.json()) as AnalyzeApiResponse;
      setResult(payload);
      setAnalyzedText(trimmed);
    } catch (err) {
      const msg = err instanceof Error ? err.message : t("analyzeError");
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setAnalyzing(false);
    }
  }

  async function handleReport(): Promise<void> {
    if (!result || reporting || reported) return;
    setReporting(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          analysisId: result.analysisId,
          note: `${channel} (${result.scamType}): ${result.whatTheyWant}`.slice(
            0,
            1800,
          ),
        }),
      });
      if (!res.ok) {
        throw new Error(t("reportError"));
      }
      setReported(true);
      toast.success(t("reportSuccess"));
      router.refresh();
    } catch {
      toast.error(t("reportError"));
    } finally {
      setReporting(false);
    }
  }

  function handleSave(): void {
    setSavedNotice(true);
    toast.success(t("savedSuccess"));
  }

  function handleAskCoach(): void {
    const url = result?.analysisId
      ? `/${locale}/coach?analysisId=${encodeURIComponent(result.analysisId)}`
      : `/${locale}/coach`;
    router.push(url);
  }

  const highlightPhrases = useMemo(() => {
    if (!result) return [];
    const fromSignals = result.matchedPhrases ?? [];
    const fromLabels = result.redFlags.map((rf) => rf.label);
    return [...fromSignals, ...fromLabels];
  }, [result]);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant="outline"
            className="border-brand-from/30 bg-card text-xs font-semibold text-text"
          >
            <ShieldAlert
              className="me-1.5 size-3.5 text-brand-from"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            {t("eyebrow")}
          </Badge>
        </div>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-text sm:text-3xl">
          {t("title")}
        </h1>
        <p className="max-w-2xl text-sm text-muted sm:text-base">
          {t("subtitle")}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="rounded-xl border-border bg-card shadow-sm lg:col-span-5">
          <CardHeader className="space-y-3">
            <CardTitle className="font-heading text-base font-semibold">
              {t("inputTitle")}
            </CardTitle>
            <Tabs value={channel} onValueChange={handleChannelChange}>
              <TabsList className="grid h-auto w-full grid-cols-3 gap-1 bg-surface p-1 sm:grid-cols-5">
                {(["SMS", "EMAIL", "WHATSAPP", "CALL", "URL"] as const).map(
                  (ch) => (
                    <TabsTrigger
                      key={ch}
                      value={ch}
                      className="min-h-[40px] text-xs font-semibold"
                    >
                      {t(`channels.${ch}`)}
                    </TabsTrigger>
                  ),
                )}
              </TabsList>
            </Tabs>
          </CardHeader>

          <CardContent>
            <form onSubmit={runAnalyze} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="shield-analyzer-input" className="text-sm font-medium">
                  {t("inputLabel")}
                </Label>
                <Textarea
                  id="shield-analyzer-input"
                  value={message}
                  maxLength={MAX_LENGTH}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t(`placeholders.${channel}`)}
                  rows={6}
                  className="resize-y rounded-md border-border bg-surface text-text placeholder:text-muted"
                />
                <div className="flex items-center justify-between text-xs text-muted">
                  <span>{t("piiNotice")}</span>
                  <span className="tabular-nums">
                    {message.length}/{MAX_LENGTH}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-muted">
                  {t("presetsLabel")}
                </p>
                <div className="flex flex-wrap gap-2">
                  {(["otp", "phishing", "safe"] as const).map((presetKey) => (
                    <Button
                      key={presetKey}
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setMessage(tDemo(`examples.${presetKey}.text`))}
                      className="min-h-[40px] rounded-full border-border bg-surface text-xs text-text hover:bg-bg"
                    >
                      {tDemo(`examples.${presetKey}.label`)}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 rounded-lg border border-dashed border-border bg-surface p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-medium text-text">
                    <ImagePlus
                      className="size-4 text-brand-from"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>{t("screenshotLabel")}</span>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="sr-only"
                    id="shield-screenshot-upload"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    className="min-h-[40px] border-border bg-card text-xs"
                  >
                    <Upload className="me-1.5 size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    {t("uploadButton")}
                  </Button>
                </div>

                {imagePreviewUrl ? (
                  <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-card p-2">
                    <div className="flex items-center gap-2.5 overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={imagePreviewUrl}
                        alt={t("screenshotAlt")}
                        className="size-12 shrink-0 rounded object-cover"
                      />
                      <span className="truncate text-xs text-muted">
                        {imageFile?.name}
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={removeImage}
                      aria-label={t("removeImage")}
                      className="min-h-[40px] min-w-[40px] text-dangerous hover:bg-dangerous-soft"
                    >
                      <Trash2 className="size-4" strokeWidth={1.75} aria-hidden="true" />
                    </Button>
                  </div>
                ) : (
                  <p className="text-xs text-muted">{t("screenshotHint")}</p>
                )}
              </div>

              {errorMsg ? (
                <div
                  role="alert"
                  className="rounded-md border border-dangerous/30 bg-dangerous-soft px-3 py-2 text-xs font-medium text-dangerous"
                >
                  {errorMsg}
                </div>
              ) : null}

              <Button
                type="submit"
                disabled={analyzing}
                className="brand-gradient min-h-[44px] w-full rounded-md font-semibold text-white shadow-sm hover:brightness-105"
              >
                {analyzing ? (
                  <Loader2 className="me-2 size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ScanSearch className="me-2 size-4" strokeWidth={1.75} aria-hidden="true" />
                )}
                {analyzing ? t("analyzing") : t("analyzeButton")}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6 lg:col-span-7" aria-live="polite">
          {!result ? (
            <Card className="flex min-h-[420px] flex-col items-center justify-center rounded-xl border-border bg-card p-8 text-center shadow-sm">
              <div className="flex size-14 items-center justify-center rounded-2xl border border-border bg-surface text-brand-from">
                <ScanSearch className="size-7" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-heading text-lg font-bold text-text">
                {t("emptyTitle")}
              </h2>
              <p className="mt-2 max-w-md text-sm text-muted">
                {t("emptyDescription")}
              </p>
            </Card>
          ) : (
            <Card className="rounded-xl border-border bg-card shadow-sm">
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                <div className="space-y-1">
                  <CardTitle className="font-heading text-lg font-bold text-text">
                    {t("resultTitle")}
                  </CardTitle>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                    <Badge variant="outline" className="border-border bg-surface">
                      {t(`scamTypes.${result.scamType}`)}
                    </Badge>
                    <span className="tabular-nums">
                      {t("confidenceLabel", {
                        value: Math.round(result.confidence * 100),
                      })}
                    </span>
                  </div>
                </div>
                <RiskBadge
                  level={result.riskLevel}
                  label={tDemo(`riskLevels.${result.riskLevel}`)}
                />
              </CardHeader>

              <CardContent className="space-y-6 pt-6">
                {result.fallback ? (
                  <div className="flex items-start gap-2.5 rounded-lg border border-info/30 bg-info-soft p-3 text-xs text-text">
                    <Info
                      className="mt-0.5 size-4 shrink-0 text-info"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>{t("fallbackNotice")}</span>
                  </div>
                ) : null}

                <div className="space-y-4">
                  <RiskGauge
                    score={result.riskScore}
                    level={result.riskLevel}
                    levelLabel={tDemo(`riskLevels.${result.riskLevel}`)}
                    scoreLabel={tDemo("scoreLabel")}
                    subtitle={t(`scamTypes.${result.scamType}`)}
                  />
                  <div className="space-y-2 rounded-xl border border-border bg-surface p-4 text-start">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                      {t("whatTheyWantLabel")}
                    </p>
                    <p className="text-sm leading-relaxed text-text">
                      {result.whatTheyWant}
                    </p>
                    {result.maskedItems.length > 0 ? (
                      <p className="text-xs text-info">
                        {t("redactedCount", { count: result.maskedItems.length })}
                      </p>
                    ) : null}
                  </div>
                </div>

                {analyzedText ? (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                      {t("highlightedTextLabel")}
                    </p>
                    <div className="rounded-lg border border-border bg-surface p-4">
                      <HighlightedMessage
                        text={analyzedText}
                        phrases={highlightPhrases}
                      />
                    </div>
                  </div>
                ) : null}

                <div className="space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                    {t("redFlagsTitle")}
                  </p>
                  {result.redFlags.length === 0 ? (
                    <p className="rounded-lg border border-border bg-surface p-3 text-xs text-muted">
                      {t("noRedFlags")}
                    </p>
                  ) : (
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {result.redFlags.map((flag, i) => (
                        <div
                          key={`${flag.label}-${i}`}
                          className="rounded-lg border border-dangerous/25 bg-dangerous-soft/60 p-3"
                        >
                          <div className="flex items-center gap-1.5 text-xs font-bold text-dangerous">
                            <AlertTriangle
                              className="size-3.5 shrink-0"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                            <span>{flag.label}</span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-text/90">
                            {flag.explanation}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {result.doNot.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                      {t("doNotTitle")}
                    </p>
                    <ul className="space-y-1.5 rounded-lg border border-border bg-surface p-3.5">
                      {result.doNot.map((item, idx) => (
                        <li
                          key={`${idx}-${item.slice(0, 12)}`}
                          className="flex items-start gap-2 text-xs text-text"
                        >
                          <Ban
                            className="mt-0.5 size-3.5 shrink-0 text-dangerous"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <ReflexPanel
                  steps={result.recommendedReflex}
                  officialContactUrl={officialContactUrl}
                />

                <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
                  <Button
                    type="button"
                    variant={reported ? "outline" : "default"}
                    disabled={reporting || reported}
                    onClick={handleReport}
                    className={cn(
                      "min-h-[44px]",
                      !reported &&
                        "bg-dangerous text-white hover:bg-dangerous/90",
                    )}
                  >
                    {reporting ? (
                      <Loader2 className="me-2 size-4 animate-spin" aria-hidden="true" />
                    ) : reported ? (
                      <CheckCircle2 className="me-2 size-4 text-safe" strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                      <Flag className="me-2 size-4" strokeWidth={1.75} aria-hidden="true" />
                    )}
                    {reported ? t("reportedButton") : t("reportButton")}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleSave}
                    className="min-h-[44px] border-border bg-surface"
                  >
                    <BookmarkCheck
                      className="me-2 size-4 text-safe"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    {savedNotice ? t("savedButton") : t("saveButton")}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleAskCoach}
                    className="min-h-[44px] border-brand-from/40 bg-card text-text hover:bg-surface"
                  >
                    <MessageSquareHeart
                      className="me-2 size-4 text-brand-from"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    {t("askCoachButton")}
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    asChild
                    className="ms-auto min-h-[44px] text-xs text-muted hover:text-text"
                  >
                    <a href={officialContactUrl} target="_blank" rel="noopener noreferrer">
                      <PhoneCall className="me-1.5 size-3.5" strokeWidth={1.75} aria-hidden="true" />
                      {t("officialChannelButton")}
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
