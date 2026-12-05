"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import type { ReactElement } from "react";
import { cn } from "@/lib/utils";

export const KENO_LOGO = {
  src: "/logos/keno.png",
  alt: "Keno",
  width: 635,
  height: 160,
} as const;

interface KenoMarkProps {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  orbit?: boolean;
  pulse?: boolean;
  showWordmark?: boolean;
  useRasterLogo?: boolean;
  className?: string;
}

const SIZE_PX: Record<NonNullable<KenoMarkProps["size"]>, string> = {
  xs: "size-6",
  sm: "size-8",
  md: "size-10",
  lg: "size-14",
  xl: "size-20",
};

/**
 * Animated Keno visual mark: blue protection circle + bright yellow pause dot.
 * Uses transform & opacity only; respects prefers-reduced-motion.
 */
export function KenoMark({
  size = "md",
  orbit = false,
  pulse = true,
  showWordmark = false,
  useRasterLogo = false,
  className,
}: KenoMarkProps): ReactElement {
  const prefersReducedMotion = useReducedMotion();
  const shouldOrbit = orbit && !prefersReducedMotion;
  const shouldPulse = pulse && !prefersReducedMotion;

  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span className={cn("relative inline-flex shrink-0 items-center justify-center", SIZE_PX[size])}>
        <svg
          viewBox="0 0 64 64"
          className="size-full overflow-visible"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="kenoCircleGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="var(--keno-blue, #3B82F6)" />
              <stop offset="100%" stopColor="var(--keno-blue-deep, #4715E9)" />
            </linearGradient>
          </defs>

          {/* Subtle ambient protection core */}
          <circle
            cx="32"
            cy="32"
            r="22"
            fill="var(--keno-blue, #2563EB)"
            fillOpacity="0.14"
          />

          {/* Primary protection ring */}
          <circle
            cx="32"
            cy="32"
            r="22"
            stroke="url(#kenoCircleGrad)"
            strokeWidth="6.5"
          />

          {/* Orbiting / pulsing bright yellow pause dot */}
          <motion.g
            style={{ transformOrigin: "32px 32px" }}
            animate={shouldOrbit ? { rotate: 360 } : undefined}
            transition={
              shouldOrbit
                ? { duration: 10, repeat: Infinity, ease: "linear" }
                : undefined
            }
          >
            {shouldPulse ? (
              <motion.circle
                cx="48"
                cy="16"
                r="8.5"
                fill="var(--keno-yellow, #FFD21F)"
                fillOpacity="0.35"
                animate={{ scale: [0.85, 1.35, 0.85], opacity: [0.45, 0.12, 0.45] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: "48px 16px" }}
              />
            ) : null}
            <circle
              cx="48"
              cy="16"
              r="6.2"
              fill="var(--keno-yellow, #FFD21F)"
            />
          </motion.g>
        </svg>
      </span>

      {useRasterLogo ? (
        <span className="inline-flex items-center rounded-lg bg-white/95 px-2 py-0.5 shadow-xs">
          <Image
            src={KENO_LOGO.src}
            alt={KENO_LOGO.alt}
            width={KENO_LOGO.width}
            height={KENO_LOGO.height}
            className="h-5 w-auto object-contain sm:h-6"
          />
        </span>
      ) : showWordmark ? (
        <span className="font-heading text-lg font-extrabold tracking-tight text-text">
          Keno
        </span>
      ) : null}
    </span>
  );
}
