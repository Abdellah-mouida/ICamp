"use client";

import { Briefcase, GraduationCap, HeartHandshake } from "lucide-react";
import type { ReactElement } from "react";
import { cn } from "@/lib/utils";

export type PersonaProfileKey = "SENIOR" | "STUDENT" | "ENTREPRENEUR";

interface PersonaCardProps {
  profile: PersonaProfileKey;
  name: string;
  ageLabel: string;
  job: string;
  digitalLevel: string;
  story: string;
  selected?: boolean;
  onSelect?: () => void;
  actionLabel?: string;
  className?: string;
}

const PROFILE_ICON = {
  SENIOR: HeartHandshake,
  STUDENT: GraduationCap,
  ENTREPRENEUR: Briefcase,
} as const;

export function PersonaCard({
  profile,
  name,
  ageLabel,
  job,
  digitalLevel,
  story,
  selected = false,
  onSelect,
  actionLabel,
  className,
}: PersonaCardProps): ReactElement {
  const Icon = PROFILE_ICON[profile];

  return (
    <article
      className={cn(
        "flex h-full flex-col justify-between rounded-lg border bg-card p-6 shadow-sm transition-all duration-300",
        selected
          ? "border-brand shadow-md ring-2 ring-brand/20"
          : "border-border hover:shadow-md",
        className,
      )}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-md border border-brand-teal/30 bg-brand-teal-soft text-brand-teal">
              <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-heading text-lg font-bold text-text">{name}</h3>
              <p className="text-xs font-medium text-muted">
                {ageLabel} · {job}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-3">
          <span className="inline-flex items-center rounded-full border border-border bg-bg px-2.5 py-0.5 text-xs font-semibold text-muted">
            {digitalLevel}
          </span>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-text/90">{story}</p>
      </div>

      {onSelect && actionLabel ? (
        <button
          type="button"
          onClick={onSelect}
          className={cn(
            "mt-5 inline-flex min-h-[44px] w-full items-center justify-center rounded-md px-4 text-sm font-semibold transition-colors",
            selected
              ? "bg-brand text-white"
              : "border border-border bg-bg text-text hover:bg-surface",
          )}
        >
          {actionLabel}
        </button>
      ) : null}
    </article>
  );
}
