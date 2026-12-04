"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactElement } from "react";
import { cn } from "@/lib/utils";

interface GradientMeshProps {
  className?: string;
}

export function GradientMesh({ className }: GradientMeshProps): ReactElement {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        className
      )}
    >
      <motion.div
        className="absolute -top-32 start-[-10%] h-[420px] w-[420px] rounded-full opacity-20 blur-3xl will-change-transform"
        style={{
          background:
            "radial-gradient(circle, var(--brand-from) 0%, transparent 70%)",
        }}
        animate={
          prefersReducedMotion
            ? undefined
            : { x: [0, 24, -12, 0], y: [0, 18, -10, 0] }
        }
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-12 end-[-8%] h-[380px] w-[380px] rounded-full opacity-15 blur-3xl will-change-transform"
        style={{
          background:
            "radial-gradient(circle, var(--brand-to) 0%, transparent 70%)",
        }}
        animate={
          prefersReducedMotion
            ? undefined
            : { x: [0, -22, 14, 0], y: [0, -16, 12, 0] }
        }
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-[-120px] start-1/3 h-[340px] w-[340px] rounded-full opacity-10 blur-3xl will-change-transform"
        style={{
          background:
            "radial-gradient(circle, var(--info) 0%, transparent 70%)",
        }}
        animate={
          prefersReducedMotion
            ? undefined
            : { x: [0, 16, -16, 0], y: [0, -14, 8, 0] }
        }
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}
