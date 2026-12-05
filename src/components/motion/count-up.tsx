"use client";

import { useInView, useReducedMotion } from "framer-motion";
import { useLocale } from "next-intl";
import { type ReactElement, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface CountUpProps {
  to: number;
  durationMs?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
}

export function CountUp({
  to,
  durationMs = 600,
  prefix = "",
  suffix = "",
  decimals = 0,
  className,
}: CountUpProps): ReactElement {
  const locale = useLocale();
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const [value, setValue] = useState<number>(0);

  useEffect(() => {
    if (prefersReducedMotion || !inView) return;

    let frameId = 0;
    const start = performance.now();

    function tick(now: number): void {
      const elapsed = now - start;
      const progress = Math.min(elapsed / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(to * eased);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setValue(to);
      }
    }

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [inView, to, durationMs, prefersReducedMotion]);

  const displayedValue = prefersReducedMotion ? to : value;

  const formatter = useMemo(() => {
    const numberLocale =
      locale === "ar" ? "ar-MA-u-nu-latn" : locale === "en" ? "en-US" : "fr-MA";
    return new Intl.NumberFormat(numberLocale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }, [locale, decimals]);

  const formatted =
    decimals > 0
      ? formatter.format(Number(displayedValue.toFixed(decimals)))
      : formatter.format(Math.round(displayedValue));

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
