"use client";

import { ExternalLink, Flag, OctagonAlert, PhoneCall } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { MandatoryNotices } from "@/components/shared/mandatory-notices";

export interface ReflexPanelStep {
  phase: "STOP" | "VERIFY" | "REPORT";
  action: string;
}

interface ReflexPanelProps {
  steps?: ReflexPanelStep[];
  officialContactUrl?: string;
  showMandatoryNotices?: boolean;
}

export function ReflexPanel({
  steps,
  officialContactUrl,
  showMandatoryNotices = false,
}: ReflexPanelProps): ReactElement {
  const tReflex = useTranslations("reflex");

  const stopAction =
    steps?.find((s) => s.phase === "STOP")?.action ?? tReflex("stopDesc");
  const verifyAction =
    steps?.find((s) => s.phase === "VERIFY")?.action ?? tReflex("verifyDesc");
  const reportAction =
    steps?.find((s) => s.phase === "REPORT")?.action ?? tReflex("reportDesc");

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-dangerous/35 bg-dangerous-soft p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-dangerous">
            <OctagonAlert className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>{tReflex("stop")}</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-text/90">{stopAction}</p>
        </div>

        <div className="rounded-lg border border-suspicious/40 bg-suspicious-soft p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-suspicious">
            <PhoneCall className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>{tReflex("verify")}</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-text/90">{verifyAction}</p>
          {officialContactUrl ? (
            <a
              href={officialContactUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-text underline underline-offset-4 hover:opacity-80"
            >
              <span>{tReflex("officialLink")}</span>
              <ExternalLink className="size-3" strokeWidth={1.75} aria-hidden="true" />
            </a>
          ) : null}
        </div>

        <div className="rounded-lg border border-safe/35 bg-safe-soft p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-safe">
            <Flag className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>{tReflex("report")}</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-text/90">{reportAction}</p>
        </div>
      </div>

      {showMandatoryNotices ? <MandatoryNotices compact /> : null}
    </div>
  );
}
