"use client";

import { Info, ShieldAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { cn } from "@/lib/utils";

interface MandatoryNoticesProps {
  className?: string;
  compact?: boolean;
}

export function MandatoryNotices({
  className,
  compact = false,
}: MandatoryNoticesProps): ReactElement {
  const t = useTranslations("mandatory");

  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-surface p-3.5 text-xs text-muted",
        compact ? "space-y-1.5" : "space-y-2",
        className,
      )}
    >
      <p className="flex items-start gap-2 leading-relaxed">
        <Info
          className="mt-0.5 size-4 shrink-0 text-[var(--keno-blue)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <span>{t("aiLimit")}</span>
      </p>
      <p className="flex items-start gap-2 font-semibold leading-relaxed text-text">
        <ShieldAlert
          className="mt-0.5 size-4 shrink-0 text-[var(--keno-yellow-ink)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <span>{t("neverAskCode")}</span>
      </p>
    </div>
  );
}
