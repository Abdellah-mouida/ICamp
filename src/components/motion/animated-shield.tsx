"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactElement } from "react";
import { cn } from "@/lib/utils";

interface AnimatedShieldProps {
  className?: string;
}

export function AnimatedShield({
  className,
}: AnimatedShieldProps): ReactElement {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative flex items-center justify-center select-none",
        className
      )}
    >
      <motion.div
        className="absolute inset-0 rounded-full opacity-25 blur-2xl"
        style={{
          background:
            "radial-gradient(circle, var(--brand-from) 0%, var(--brand-to) 55%, transparent 75%)",
        }}
        animate={
          prefersReducedMotion
            ? undefined
            : { scale: [0.94, 1.06, 0.94], opacity: [0.18, 0.32, 0.18] }
        }
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
      />

      <svg
        viewBox="0 0 180 180"
        className="relative size-44 sm:size-52"
        fill="none"
      >
        <defs>
          <linearGradient
            id="vigilanceShieldGrad"
            x1="28"
            y1="20"
            x2="152"
            y2="164"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="var(--brand-from)" />
            <stop offset="100%" stopColor="var(--brand-to)" />
          </linearGradient>
        </defs>

        <motion.circle
          cx="90"
          cy="90"
          r="76"
          stroke="var(--border)"
          strokeWidth="1.25"
          strokeDasharray="6 6"
          animate={prefersReducedMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
          style={{ transformOrigin: "90px 90px" }}
        />

        <motion.path
          d="M90 22L142 42V86C142 119.5 119.8 148.6 90 158C60.2 148.6 38 119.5 38 86V42L90 22Z"
          fill="var(--card)"
          fillOpacity="0.85"
          stroke="url(#vigilanceShieldGrad)"
          strokeWidth="3"
          initial={prefersReducedMotion ? false : { pathLength: 0.2, opacity: 0.6 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />

        <motion.path
          d="M68 91L83 106L114 73"
          stroke="var(--safe)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={prefersReducedMotion ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.65, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
    </div>
  );
}
