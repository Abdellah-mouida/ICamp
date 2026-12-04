"use client";

import { useReducedMotion } from "framer-motion";
import { type ReactElement, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface TypingTextProps {
  text: string;
  speedMs?: number;
  className?: string;
  showCursor?: boolean;
}

export function TypingText({
  text,
  speedMs = 15,
  className,
  showCursor = true,
}: TypingTextProps): ReactElement {
  const prefersReducedMotion = useReducedMotion();
  const [visibleCount, setVisibleCount] = useState<number>(
    prefersReducedMotion ? text.length : 0
  );

  useEffect(() => {
    if (prefersReducedMotion) {
      setVisibleCount(text.length);
      return;
    }

    setVisibleCount(0);
    const step = Math.max(1, Math.ceil(text.length / 80));
    const timer = window.setInterval(() => {
      setVisibleCount((prev) => {
        const next = prev + step;
        if (next >= text.length) {
          window.clearInterval(timer);
          return text.length;
        }
        return next;
      });
    }, speedMs);

    return () => window.clearInterval(timer);
  }, [text, speedMs, prefersReducedMotion]);

  const isTyping = !prefersReducedMotion && visibleCount < text.length;

  return (
    <span className={cn(className)}>
      {text.slice(0, visibleCount)}
      {showCursor && isTyping ? (
        <span
          aria-hidden="true"
          className="ms-0.5 inline-block h-[1em] w-[2px] translate-y-[0.1em] bg-brand-from animate-pulse"
        />
      ) : null}
    </span>
  );
}
