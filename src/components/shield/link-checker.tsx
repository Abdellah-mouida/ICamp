"use client";

import jsQR from "jsqr";
import {
  BotMessageSquare,
  Camera,
  Check,
  Copy,
  Flag,
  Info,
  Link2,
  Loader2,
  QrCode,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import QRCode from "qrcode";
import { type ChangeEvent, type FormEvent, type ReactElement, useEffect, useMemo, useRef, useState } from "react";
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
import { LINK_FIXTURES, QR_FIXTURES } from "@/fixtures";
import { Link } from "@/i18n/navigation";
import { analyzeLinkStatic } from "@/lib/ai/link-heuristics";
import type { LinkAnalysisResult, UnifiedRiskLevel } from "@/lib/ai/schemas";
import { cn } from "@/lib/utils";

interface LinkApiResponse extends LinkAnalysisResult {
  source: "ai" | "heuristics" | "golden";
  fallback: boolean;
  linkCheckId?: string;
}

interface LinkCheckerProps {
  officialContactUrl: string;
}

function extractFirstUrl(text: string): string {
  const match = /(https?:\/\/[^\s"'<>]+|www\.[^\s"'<>]+)/i.exec(text);
  return match ? match[1] : text.trim();
}

function toChipSeverity(
  severity: UnifiedRiskLevel,
): "high" | "medium" | "info" {
  if (severity === "DANGEROUS") return "high";
  if (severity === "SUSPICIOUS") return "medium";
  return "info";
}

export function LinkChecker({
  officialContactUrl,
}: LinkCheckerProps): ReactElement {
  const t = useTranslations("linkCheckerPage");
  const tDemo = useTranslations("demo");
  const tMandatory = useTranslations("mandatory");
  const locale = useLocale() as "fr" | "en" | "ar";

  const [mode, setMode] = useState<"paste" | "camera" | "upload">("paste");
  const [input, setInput] = useState<string>("");
  const [inputType, setInputType] = useState<"link" | "qr">("link");
  const [loading, setLoading] = useState<boolean>(false);
  const [reporting, setReporting] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [result, setResult] = useState<LinkApiResponse | null>(null);
  const [qrPreviews, setQrPreviews] = useState<Record<string, string>>({});
  const [cameraRunning, setCameraRunning] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanTimerRef = useRef<number | null>(null);

  const sampleLinks = useMemo(() => {
    const picks = [
      "link-safe-01",
      "link-dang-01",
      "link-susp-01",
      "link-dang-06",
      "link-dang-08",
      "link-susp-03",
    ];
    return picks
      .map((id) => LINK_FIXTURES.find((f) => f.id === id))
      .filter((f): f is (typeof LINK_FIXTURES)[number] => Boolean(f));
  }, []);

  const sampleQrs = useMemo(() => QR_FIXTURES.slice(0, 4), []);

  useEffect(() => {
    let active = true;
    void Promise.all(
      sampleQrs.map(async (item) => {
        try {
          const url = await QRCode.toDataURL(item.payload, {
            width: 120,
            margin: 1,
            color: { dark: "#2B2F36", light: "#FFFFFF" },
          });
          return [item.id, url] as const;
        } catch {
          return [item.id, ""] as const;
        }
      }),
    ).then((entries) => {
      if (!active) return;
      const map: Record<string, string> = {};
      for (const [id, dataUrl] of entries) {
        if (dataUrl) map[id] = dataUrl;
      }
      setQrPreviews(map);
    });
    return () => {
      active = false;
    };
  }, [sampleQrs]);

  function stopCamera(): void {
    if (scanTimerRef.current !== null) {
      window.clearInterval(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    setCameraRunning(false);
  }

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  async function runCheck(
    rawInput: string,
    kind: "link" | "qr" = inputType,
    contextText?: string,
  ): Promise<void> {
    const trimmed = rawInput.trim();
    if (trimmed.length < 3) {
      toast.error(t("tooShort"));
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/ai/link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: trimmed,
          inputType: kind,
          contextText,
          locale,
        }),
      });
      const payload = (await response.json()) as
        | LinkApiResponse
        | { error?: string };
      if (!response.ok || !("riskScore" in payload)) {
        toast.error(
          "error" in payload && payload.error ? payload.error : t("error"),
        );
        return;
      }
      setResult(payload);
    } catch {
      const localFallback = analyzeLinkStatic({
        input: trimmed,
        contextText,
        inputType: kind,
        locale,
      });
      setResult({
        ...localFallback,
        source: "heuristics",
        fallback: true,
      });
      toast.info(t("fallbackNotice"));
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: FormEvent): Promise<void> {
    e.preventDefault();
    const extracted =
      inputType === "link" && /\s/.test(input.trim())
        ? extractFirstUrl(input)
        : input.trim();
    const context =
      inputType === "link" && extracted !== input.trim()
        ? input.trim()
        : undefined;
    await runCheck(extracted, inputType, context);
  }

  async function handleStartCamera(): Promise<void> {
    setCameraError(null);
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setCameraError(t("cameraUnavailable"));
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      setCameraRunning(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      const hasBarcodeDetector =
        typeof window !== "undefined" && "BarcodeDetector" in window;
      const DetectorCtor = hasBarcodeDetector
        ? (
            window as unknown as {
              BarcodeDetector?: new (opts: { formats: string[] }) => {
                detect: (src: HTMLVideoElement) => Promise<Array<{ rawValue?: string }>>;
              };
            }
          ).BarcodeDetector
        : undefined;
      const detector = DetectorCtor
        ? new DetectorCtor({ formats: ["qr_code"] })
        : null;

      scanTimerRef.current = window.setInterval(async () => {
        const video = videoRef.current;
        if (!video || video.readyState < 2) return;

        let decoded: string | null = null;
        if (detector) {
          try {
            const found = await detector.detect(video);
            decoded = found[0]?.rawValue ?? null;
          } catch {
            decoded = null;
          }
        }

        if (!decoded && ctx && video.videoWidth > 0 && video.videoHeight > 0) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const qr = jsQR(imageData.data, imageData.width, imageData.height);
          decoded = qr?.data ?? null;
        }

        if (decoded) {
          stopCamera();
          setInput(decoded);
          setInputType("qr");
          setMode("paste");
          toast.success(t("qrDecodedSuccess"));
          void runCheck(decoded, "qr");
        }
      }, 380);
    } catch {
      setCameraError(t("cameraDenied"));
    }
  }

  async function handleQrImageUpload(e: ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      toast.error(t("invalidImageType"));
      return;
    }

    const imgUrl = URL.createObjectURL(file);
    try {
      const img = new window.Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("image_load_error"));
        img.src = imgUrl;
      });
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        toast.error(t("qrNotFound"));
        return;
      }
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const qr = jsQR(imageData.data, imageData.width, imageData.height);
      if (!qr?.data) {
        toast.error(t("qrNotFound"));
        return;
      }
      setInput(qr.data);
      setInputType("qr");
      setMode("paste");
      toast.success(t("qrDecodedSuccess"));
      await runCheck(qr.data, "qr");
    } catch {
      toast.error(t("qrNotFound"));
    } finally {
      URL.revokeObjectURL(imgUrl);
    }
  }

  async function handleReport(): Promise<void> {
    if (!result || reporting) return;
    setReporting(true);
    const inspectedTarget = result.extractedUrl ?? result.normalizedDomain ?? "link";
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          note: `[Mou3ayin Lien & QR] ${result.riskLevel} (${result.riskScore}/100) — ${inspectedTarget}: ${result.summary}`.slice(
            0,
            1900,
          ),
        }),
      });
      if (!res.ok) throw new Error("report_error");
      toast.success(t("reportSuccess"));
    } catch {
      toast.error(t("reportError"));
    } finally {
      setReporting(false);
    }
  }

  async function handleCopySummary(): Promise<void> {
    if (!result) return;
    const inspectedTarget = result.extractedUrl ?? result.normalizedDomain ?? input;
    const summaryText = `Vigilance IA (${result.riskLevel} ${result.riskScore}/100)\n${inspectedTarget}\n${result.summary}\n${tMandatory("neverAskCode")}`;
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      toast.success(t("copiedSuccess"));
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error(t("error"));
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
          <Badge variant="outline" className="border-border bg-card text-xs font-semibold">
            <Sparkles className="me-1.5 size-3.5 text-info" strokeWidth={1.75} aria-hidden="true" />
            {t("eyebrow")}
          </Badge>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-text sm:text-3xl">
            {t("title")}
          </h1>
          <p className="max-w-2xl text-sm text-muted">{t("subtitle")}</p>
        </div>

        <Badge
          variant="outline"
          className="border-safe/30 bg-safe-soft px-3 py-1.5 text-xs font-semibold text-safe"
        >
          <ShieldCheck className="me-1.5 size-4" strokeWidth={1.75} aria-hidden="true" />
          {t("neverOpensBadge")}
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <Card className="rounded-3xl border-border bg-card shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="font-heading text-lg font-bold text-text">
                {t("inputCardTitle")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Tabs
                value={mode}
                onValueChange={(v) => {
                  if (v !== "camera") stopCamera();
                  setMode(v as "paste" | "camera" | "upload");
                }}
              >
                <TabsList className="grid w-full grid-cols-3 bg-surface p-1">
                  <TabsTrigger value="paste" className="min-h-[40px] text-xs font-semibold">
                    <Link2 className="me-1.5 size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    {t("tabs.paste")}
                  </TabsTrigger>
                  <TabsTrigger value="camera" className="min-h-[40px] text-xs font-semibold">
                    <Camera className="me-1.5 size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    {t("tabs.camera")}
                  </TabsTrigger>
                  <TabsTrigger value="upload" className="min-h-[40px] text-xs font-semibold">
                    <Upload className="me-1.5 size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    {t("tabs.upload")}
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="paste" className="mt-4 space-y-4">
                  <form onSubmit={handleSubmit} className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <Label htmlFor="link-checker-input" className="text-xs font-semibold text-muted">
                        {t("inputLabel")}
                      </Label>
                      <div className="flex items-center gap-1 rounded-full border border-border bg-surface p-0.5 text-[11px]">
                        <button
                          type="button"
                          onClick={() => setInputType("link")}
                          className={cn(
                            "rounded-full px-2.5 py-1 font-semibold",
                            inputType === "link"
                              ? "bg-primary text-primary-foreground"
                              : "text-muted",
                          )}
                        >
                          {t("typeLink")}
                        </button>
                        <button
                          type="button"
                          onClick={() => setInputType("qr")}
                          className={cn(
                            "rounded-full px-2.5 py-1 font-semibold",
                            inputType === "qr"
                              ? "bg-primary text-primary-foreground"
                              : "text-muted",
                          )}
                        >
                          {t("typeQr")}
                        </button>
                      </div>
                    </div>

                    <Textarea
                      id="link-checker-input"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      rows={4}
                      maxLength={2500}
                      placeholder={t("placeholder")}
                      className="resize-none rounded-2xl border-border bg-surface text-sm text-text"
                    />

                    <Button
                      type="submit"
                      disabled={loading || input.trim().length < 3}
                      className="brand-gradient min-h-[44px] w-full rounded-xl font-semibold text-white"
                    >
                      {loading ? (
                        <Loader2 className="me-2 size-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <QrCode className="me-2 size-4" strokeWidth={1.75} aria-hidden="true" />
                      )}
                      {loading ? t("analyzing") : t("analyzeButton")}
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="camera" className="mt-4 space-y-3">
                  <div className="flex h-56 flex-col items-center justify-center overflow-hidden rounded-2xl border border-border bg-surface p-3 text-center">
                    {cameraRunning ? (
                      <video
                        ref={videoRef}
                        autoPlay
                        muted
                        playsInline
                        className="h-full w-full rounded-xl object-cover"
                      />
                    ) : (
                      <div className="space-y-2">
                        <Camera className="mx-auto size-8 text-info" strokeWidth={1.75} aria-hidden="true" />
                        <p className="text-xs text-muted">
                          {cameraError ?? t("cameraHint")}
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="flex justify-center gap-2">
                    {cameraRunning ? (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={stopCamera}
                        className="min-h-[44px] rounded-xl"
                      >
                        {t("stopCamera")}
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        onClick={() => void handleStartCamera()}
                        className="brand-gradient min-h-[44px] rounded-xl px-5 font-semibold text-white"
                      >
                        {t("startCamera")}
                      </Button>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="upload" className="mt-4 space-y-3">
                  <label
                    htmlFor="qr-upload-input"
                    className="flex min-h-[160px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border bg-surface p-5 text-center transition-colors hover:border-primary/50"
                  >
                    <Upload className="size-7 text-info" strokeWidth={1.75} aria-hidden="true" />
                    <span className="text-sm font-semibold text-text">
                      {t("uploadTitle")}
                    </span>
                    <span className="text-xs text-muted">{t("uploadHint")}</span>
                    <input
                      id="qr-upload-input"
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) => void handleQrImageUpload(e)}
                      className="sr-only"
                    />
                  </label>
                </TabsContent>
              </Tabs>

              {/* 6 Sample Links */}
              <div className="space-y-2 border-t border-border pt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  {t("sampleLinksTitle")}
                </p>
                <div className="flex flex-wrap gap-2">
                  {sampleLinks.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setInputType("link");
                        setMode("paste");
                        setInput(item.url);
                        void runCheck(item.url, "link", item.contextText);
                      }}
                      className="min-h-[36px] rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-text transition-colors hover:border-primary/40 hover:bg-bg"
                    >
                      {item.label[locale]}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4 Generated Sample QRs */}
              <div className="space-y-2 border-t border-border pt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  {t("sampleQrsTitle")}
                </p>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {sampleQrs.map((qr) => (
                    <button
                      key={qr.id}
                      type="button"
                      onClick={() => {
                        setInputType("qr");
                        setMode("paste");
                        setInput(qr.payload);
                        void runCheck(qr.payload, "qr");
                      }}
                      className="flex flex-col items-center gap-1.5 rounded-2xl border border-border bg-surface p-2.5 text-center transition-colors hover:border-primary/40"
                    >
                      {qrPreviews[qr.id] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={qrPreviews[qr.id]}
                          alt={qr.label[locale]}
                          width={76}
                          height={76}
                          className="rounded-lg bg-white p-1"
                        />
                      ) : (
                        <div className="flex size-[76px] items-center justify-center rounded-lg bg-white">
                          <QrCode className="size-8 text-text" strokeWidth={1.75} />
                        </div>
                      )}
                      <span className="line-clamp-2 text-[11px] font-medium text-text">
                        {qr.label[locale]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-6">
          <PhoneFrame
            title="Mou3ayin Lien & QR"
            badgeText={t("neverOpensBadge")}
          >
            {!result ? (
              <div className="flex min-h-[360px] flex-col items-center justify-center space-y-3 px-4 text-center">
                <span className="flex size-14 items-center justify-center rounded-2xl bg-info-soft text-info">
                  <QrCode className="size-7" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <p className="font-heading text-base font-bold text-text">
                  {t("emptyTitle")}
                </p>
                <p className="max-w-xs text-xs text-muted">{t("emptyDesc")}</p>
              </div>
            ) : (
              <div className="space-y-4">
                {result.fallback ? (
                  <div className="flex items-start gap-2 rounded-xl border border-info/30 bg-info-soft p-3 text-xs text-text">
                    <Info className="mt-0.5 size-4 shrink-0 text-info" strokeWidth={1.75} aria-hidden="true" />
                    <span>{t("fallbackNotice")}</span>
                  </div>
                ) : null}

                <TrafficLight
                  state={result.riskLevel}
                  labels={trafficLabels}
                  size="sm"
                />

                <RiskGauge
                  score={result.riskScore}
                  level={result.riskLevel}
                  levelLabel={tDemo(`riskLevels.${result.riskLevel}`)}
                  scoreLabel={tDemo("scoreLabel")}
                  subtitle={
                    result.riskLevel === "SAFE"
                      ? t("greenSafeNote")
                      : result.summary
                  }
                />

                <div className="space-y-1.5 rounded-2xl border border-border bg-surface p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                    {t("inspectedUrlLabel")}
                  </p>
                  <p
                    dir="ltr"
                    className="break-all font-mono text-xs leading-relaxed text-text"
                  >
                    {result.segments.map((seg, i) =>
                      seg.risk === "DANGEROUS" ? (
                        <mark
                          key={i}
                          className="rounded bg-dangerous-soft px-1 font-semibold text-dangerous"
                        >
                          {seg.text}
                        </mark>
                      ) : seg.risk === "SUSPICIOUS" ? (
                        <mark
                          key={i}
                          className="rounded bg-suspicious-soft px-1 font-semibold text-text"
                        >
                          {seg.text}
                        </mark>
                      ) : (
                        <span key={i}>{seg.text}</span>
                      ),
                    )}
                  </p>
                </div>

                {result.clues.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                      {t("cluesTitle")}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {result.clues.map((clue, idx) => (
                        <ClueChip
                          key={`${clue.label}-${idx}`}
                          label={clue.label}
                          explanation={clue.explanation}
                          severity={toChipSeverity(clue.severity)}
                        />
                      ))}
                    </div>
                    <ul className="space-y-1.5 text-xs text-muted">
                      {result.clues.map((clue, idx) => (
                        <li key={`${clue.label}-exp-${idx}`}>
                          <span className="font-semibold text-text">
                            • {clue.label}:{" "}
                          </span>
                          <span>{clue.explanation}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <ReflexPanel
                  steps={result.recommendedReflex}
                  officialContactUrl={officialContactUrl}
                  showMandatoryNotices
                />

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={reporting}
                    onClick={() => void handleReport()}
                    className="min-h-[40px] flex-1 rounded-xl border-dangerous/30 bg-dangerous-soft text-xs font-semibold text-dangerous"
                  >
                    <Flag className="me-1.5 size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    {t("reportButton")}
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="min-h-[40px] flex-1 rounded-xl border-border bg-surface text-xs font-semibold text-text"
                  >
                    <Link href="/coach">
                      <BotMessageSquare className="me-1.5 size-3.5" strokeWidth={1.75} aria-hidden="true" />
                      {t("askCoachButton")}
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void handleCopySummary()}
                    className="min-h-[40px] rounded-xl border-border bg-surface text-xs font-semibold text-text"
                  >
                    {copied ? (
                      <Check className="me-1.5 size-3.5 text-safe" strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                      <Copy className="me-1.5 size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    )}
                    {t("copyButton")}
                  </Button>
                </div>

                <MandatoryNotices />
              </div>
            )}
          </PhoneFrame>
        </div>
      </div>
    </div>
  );
}
