"use client";

import { useEffect } from "react";

export function WarmupPing(): null {
  useEffect(() => {
    let cancelled = false;
    const trigger = (): void => {
      if (cancelled) return;
      fetch("/api/health", { method: "GET", priority: "low" }).catch(() => {
        // Warmup ping is best-effort only.
      });
    };

    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      const id = window.requestIdleCallback(trigger, { timeout: 2500 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback(id);
      };
    }

    const timer = setTimeout(trigger, 600);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  return null;
}
