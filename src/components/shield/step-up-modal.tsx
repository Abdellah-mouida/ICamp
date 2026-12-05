"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  Camera,
  CheckCircle2,
  Fingerprint,
  Info,
  Laptop,
  Loader2,
  ScanFace,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactElement, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  computeDeviceFingerprint,
  type DeviceSignalSummary,
} from "@/lib/device-fingerprint";
import { cn } from "@/lib/utils";

export interface StepUpResult {
  outcome: "VERIFIED" | "CHALLENGE" | "BLOCKED";
  trusted: boolean;
  deviceHash: string;
  securityScore?: number;
}

interface StepUpModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  suspiciousBehaviorCount?: number;
  enrolledDeviceHash?: string | null;
  onComplete: (result: StepUpResult) => void;
}

export function StepUpModal({
  open,
  onOpenChange,
  suspiciousBehaviorCount = 0,
  enrolledDeviceHash,
  onComplete,
}: StepUpModalProps): ReactElement {
  const t = useTranslations("stepUp");
  const tMandatory = useTranslations("mandatory");
  const prefersReducedMotion = useReducedMotion();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraDenied, setCameraDenied] = useState(false);
  const [faceScanning, setFaceScanning] = useState(false);
  const [facePassed, setFacePassed] = useState<boolean>(true);
  const [simulateNewDevice, setSimulateNewDevice] = useState(false);
  const [deviceHash, setDeviceHash] = useState<string>("");
  const [signals, setSignals] = useState<DeviceSignalSummary | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<StepUpResult | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = (): void => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (!open) {
      return () => {
        if (streamRef.current) {
          for (const track of streamRef.current.getTracks()) {
            track.stop();
          }
          streamRef.current = null;
        }
      };
    }
    return undefined;
  }, [open]);

  function handleDialogOpenChange(nextOpen: boolean): void {
    if (!nextOpen) {
      stopCamera();
      setStep(1);
      setFaceScanning(false);
      setFacePassed(true);
      setSimulateNewDevice(false);
      setResult(null);
      setCameraDenied(false);
    }
    onOpenChange(nextOpen);
  }

  useEffect(() => {
    if (!open || step !== 2) return;
    let active = true;
    void computeDeviceFingerprint({ simulateNewDevice }).then((computed) => {
      if (!active) return;
      setDeviceHash(computed.deviceHash);
      setSignals(computed.signals);
    });
    return () => {
      active = false;
    };
  }, [open, step, simulateNewDevice]);

  async function handleEnableCamera(): Promise<void> {
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setCameraDenied(true);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      setCameraDenied(false);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setCameraDenied(true);
    }
  }

  function handleRunFaceStep(pass: boolean): void {
    setFaceScanning(true);
    setFacePassed(pass);
    window.setTimeout(
      () => {
        stopCamera();
        setFaceScanning(false);
        setStep(2);
      },
      prefersReducedMotion ? 100 : 750,
    );
  }

  async function handleVerifyIdentity(): Promise<void> {
    setSubmitting(true);
    try {
      const computed =
        deviceHash.length >= 16
          ? { deviceHash }
          : await computeDeviceFingerprint({ simulateNewDevice });

      const response = await fetch("/api/identity/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method: "BOTH",
          deviceHash: computed.deviceHash,
          simulateNewDevice,
          faceScanPassed: facePassed,
          suspiciousBehaviorCount,
        }),
      });

      const payload = (await response.json()) as Partial<StepUpResult> & {
        error?: string;
      };
      if (!response.ok || !payload.outcome) {
        toast.error(payload.error ?? t("verifyError"));
        return;
      }

      const finalResult: StepUpResult = {
        outcome: payload.outcome,
        trusted: Boolean(payload.trusted),
        deviceHash: payload.deviceHash ?? computed.deviceHash,
        securityScore: payload.securityScore,
      };
      setResult(finalResult);
      setStep(3);
      onComplete(finalResult);
    } catch {
      toast.error(t("verifyError"));
    } finally {
      setSubmitting(false);
    }
  }

  const hashPreview = deviceHash
    ? `${deviceHash.slice(0, 12)}…${deviceHash.slice(-8)}`
    : "…";

  return (
    <Dialog open={open} onOpenChange={handleDialogOpenChange}>
      <DialogContent className="max-w-lg rounded-3xl border-border bg-card p-6 text-text">
        <DialogHeader className="space-y-2 text-start">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="border-info/30 bg-info-soft text-xs font-semibold text-info"
            >
              {tMandatory("simulationLabel")}
            </Badge>
            <Badge variant="outline" className="border-border bg-surface text-xs text-muted">
              {t("stepIndicator", { step })}
            </Badge>
          </div>
          <DialogTitle className="font-heading text-xl font-bold">
            {t("title")}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted">
            {t("privacyConsent")}
          </DialogDescription>
        </DialogHeader>

        {step === 1 ? (
          <div className="mt-2 space-y-4">
            <div className="relative flex h-52 flex-col items-center justify-center overflow-hidden rounded-2xl border border-border bg-surface p-4">
              {cameraActive ? (
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="h-full w-full rounded-xl object-cover"
                />
              ) : (
                <motion.div
                  animate={
                    faceScanning && !prefersReducedMotion
                      ? { scale: [1, 1.06, 1] }
                      : undefined
                  }
                  transition={{ duration: 0.8, repeat: Infinity }}
                  className="flex flex-col items-center gap-2 text-center"
                >
                  <span className="flex size-20 items-center justify-center rounded-full border-2 border-dashed border-info/50 bg-info-soft text-info">
                    <ScanFace className="size-10" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <p className="text-sm font-semibold text-text">
                    {faceScanning ? t("faceScanning") : t("faceReady")}
                  </p>
                  <p className="max-w-xs text-xs text-muted">
                    {cameraDenied ? t("cameraDeniedFallback") : t("faceHint")}
                  </p>
                </motion.div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              {!cameraActive ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void handleEnableCamera()}
                  className="min-h-[44px] rounded-xl border-border bg-surface text-xs"
                >
                  <Camera className="me-1.5 size-4" strokeWidth={1.75} aria-hidden="true" />
                  {t("enableCamera")}
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={stopCamera}
                  className="min-h-[44px] rounded-xl border-border bg-surface text-xs"
                >
                  {t("stopCamera")}
                </Button>
              )}

              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={faceScanning}
                  onClick={() => handleRunFaceStep(false)}
                  className="min-h-[44px] rounded-xl border-dangerous/30 bg-dangerous-soft text-xs font-semibold text-dangerous"
                >
                  {t("simulateFaceFail")}
                </Button>
                <Button
                  type="button"
                  disabled={faceScanning}
                  onClick={() => handleRunFaceStep(true)}
                  className="brand-gradient min-h-[44px] rounded-xl px-4 text-xs font-semibold text-white"
                >
                  {faceScanning ? (
                    <Loader2 className="me-1.5 size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="me-1.5 size-4" strokeWidth={1.75} aria-hidden="true" />
                  )}
                  {t("confirmFaceStep")}
                </Button>
              </div>
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="mt-2 space-y-4">
            <div className="space-y-3 rounded-2xl border border-border bg-surface p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Fingerprint className="size-5 text-info" strokeWidth={1.75} aria-hidden="true" />
                  <span className="font-heading text-sm font-bold text-text">
                    {t("fingerprintTitle")}
                  </span>
                </div>
                <Badge
                  variant="outline"
                  className={cn(
                    "text-xs font-semibold",
                    simulateNewDevice
                      ? "border-suspicious/30 bg-suspicious-soft text-suspicious"
                      : "border-safe/30 bg-safe-soft text-safe",
                  )}
                >
                  {simulateNewDevice ? t("newDeviceBadge") : t("knownDeviceBadge")}
                </Badge>
              </div>

              <div className="rounded-xl border border-border bg-card p-3 font-mono text-xs text-text">
                <p className="text-[11px] uppercase tracking-wide text-muted">
                  {t("shaLabel")}
                </p>
                <p className="mt-1 break-all font-semibold">{hashPreview}</p>
                {enrolledDeviceHash ? (
                  <p className="mt-1 text-[11px] text-muted">
                    {t("enrolledLabel")}: {enrolledDeviceHash.slice(0, 12)}…
                  </p>
                ) : null}
              </div>

              {signals ? (
                <div className="grid grid-cols-2 gap-2 text-xs text-muted">
                  <div className="flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-2">
                    <Laptop className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span className="truncate">{signals.platform}</span>
                  </div>
                  <div className="rounded-lg border border-border bg-card px-2.5 py-2 truncate">
                    {signals.timezone} · {signals.screen}
                  </div>
                </div>
              ) : null}

              <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-3 py-2.5">
                <Label htmlFor="sim-new-device" className="cursor-pointer text-xs font-medium text-text">
                  {t("simulateNewDeviceLabel")}
                </Label>
                <Switch
                  id="sim-new-device"
                  checked={simulateNewDevice}
                  onCheckedChange={setSimulateNewDevice}
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep(1)}
                className="min-h-[44px] rounded-xl"
              >
                {t("back")}
              </Button>
              <Button
                type="button"
                disabled={submitting}
                onClick={() => void handleVerifyIdentity()}
                className="brand-gradient min-h-[44px] rounded-xl px-5 font-semibold text-white"
              >
                {submitting ? (
                  <Loader2 className="me-2 size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ShieldCheck className="me-2 size-4" strokeWidth={1.75} aria-hidden="true" />
                )}
                {t("verifyNow")}
              </Button>
            </div>
          </div>
        ) : null}

        {step === 3 && result ? (
          <div className="mt-2 space-y-4">
            <div
              className={cn(
                "flex items-start gap-3 rounded-2xl border p-4",
                result.outcome === "VERIFIED"
                  ? "border-safe/30 bg-safe-soft"
                  : result.outcome === "CHALLENGE"
                    ? "border-suspicious/30 bg-suspicious-soft"
                    : "border-dangerous/30 bg-dangerous-soft",
              )}
            >
              {result.outcome === "VERIFIED" ? (
                <ShieldCheck className="mt-0.5 size-6 shrink-0 text-safe" strokeWidth={1.75} aria-hidden="true" />
              ) : result.outcome === "CHALLENGE" ? (
                <ShieldAlert className="mt-0.5 size-6 shrink-0 text-suspicious" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <ShieldX className="mt-0.5 size-6 shrink-0 text-dangerous" strokeWidth={1.75} aria-hidden="true" />
              )}
              <div className="space-y-1">
                <p className="font-heading text-base font-bold text-text">
                  {t(`outcomes.${result.outcome}.title`)}
                </p>
                <p className="text-sm text-muted">
                  {t(`outcomes.${result.outcome}.desc`)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-border bg-surface p-3 text-xs text-muted">
              <Info className="mt-0.5 size-4 shrink-0 text-info" strokeWidth={1.75} aria-hidden="true" />
              <span>{t("hashedOnlyNote")}</span>
            </div>

            <Button
              type="button"
              onClick={() => onOpenChange(false)}
              className="brand-gradient min-h-[44px] w-full rounded-xl font-semibold text-white"
            >
              {t("done")}
            </Button>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
