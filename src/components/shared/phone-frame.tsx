"use client";

import { Signal, Wifi } from "lucide-react";
import type { ReactElement, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PhoneFrameProps {
  children: ReactNode;
  title?: string;
  badgeText?: string;
  time?: string;
  glow?: boolean;
  className?: string;
  contentClassName?: string;
}

export function PhoneFrame({
  children,
  title = "Banque Démo",
  badgeText,
  time = "09:41",
  glow = true,
  className,
  contentClassName,
}: PhoneFrameProps): ReactElement {
  return (
    <div className={cn("relative mx-auto w-full max-w-[344px]", className)}>
      {glow ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-6 -z-10 rounded-[48px] opacity-60"
          style={{
            background:
              "radial-gradient(circle at 35% 25%, rgba(37, 99, 235, 0.28), transparent 62%), radial-gradient(circle at 75% 80%, rgba(255, 210, 31, 0.16), transparent 65%)",
          }}
        />
      ) : null}

      <div className="w-full rounded-[38px] border-[6px] border-ink/90 bg-surface p-2 shadow-lg dark:border-white/15">
        <div className="relative overflow-hidden rounded-[28px] border border-border bg-bg">
          {/* Status bar + Notch */}
          <div className="flex items-center justify-between bg-surface px-5 pt-2.5 pb-2 text-[11px] font-semibold text-text">
            <span className="tabular-nums">{time}</span>
            <span
              aria-hidden="true"
              className="h-4 w-20 rounded-full bg-ink dark:bg-black/80"
            />
            <div className="flex items-center gap-1.5 text-muted">
              <Signal className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
              <Wifi className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
            </div>
          </div>

          {/* App top bar inside phone */}
          {(title || badgeText) && (
            <div className="flex items-center justify-between border-b border-border bg-surface px-4 py-2">
              <span className="font-heading text-xs font-bold text-text">
                {title}
              </span>
              {badgeText ? (
                <span className="rounded-full border border-[var(--keno-blue)]/35 bg-[var(--keno-blue-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--keno-blue)]">
                  {badgeText}
                </span>
              ) : null}
            </div>
          )}

          <div className={cn("p-4", contentClassName)}>{children}</div>

          {/* Home indicator */}
          <div className="flex justify-center pb-2 pt-1">
            <span
              aria-hidden="true"
              className="h-1 w-24 rounded-full bg-text/20"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
