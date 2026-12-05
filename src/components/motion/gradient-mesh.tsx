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
        className="absolute -top-32 start-[-10%] h-[400px] w-[400px] rounded-full opacity-[0.07] blur-3xl will-change-transform"
        style={{
          background:
            "radial-gradient(circle, var(--brand) 0%, transparent 70%)",
        }}
        animate={
          prefersReducedMotion
            ? undefined
            : { x: [0, 20, -10, 0], y: [0, 14, -8, 0] }
        }
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-12 end-[-8%] h-[360px] w-[360px] rounded-full opacity-[0.08] blur-3xl will-change-transform"
        style={{
          background:
            "radial-gradient(circle, var(--brand-gold) 0%, transparent 70%)",
        }}
        animate={
          prefersReducedMotion
            ? undefined
            : { x: [0, -18, 12, 0], y: [0, -12, 10, 0] }
        }
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-[-120px] start-1/3 h-[340px] w-[340px] rounded-full opacity-[0.08] blur-3xl will-change-transform"
        style={{
          background:
            "radial-gradient(circle, var(--brand-teal) 0%, transparent 70%)",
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
