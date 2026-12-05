"use client";

import { motion, useReducedMotion, useScroll } from "framer-motion";
import type { ReactElement } from "react";

/**
 * Signature Keno yellow dot scroll-progress bar.
 * Uses transform only (scaleX) for zero layout shift and GPU compositing.
 */
export function ScrollDotProgress(): ReactElement | null {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] bg-transparent"
    >
      <motion.div
        className="h-full origin-left bg-gradient-to-r from-[var(--keno-blue)] via-[var(--keno-blue-hover)] to-[var(--keno-yellow)]"
        style={{ scaleX: scrollYProgress }}
      />
    </div>
  );
}
