"use client";

import type { HTMLAttributes, MouseEvent, ReactElement, ReactNode } from "react";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  blur?: boolean;
  className?: string;
}

export function GlassCard({
  children,
  blur = true,
  className,
  ...props
}: GlassCardProps): ReactElement {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[var(--glass-border)] shadow-[var(--shadow-md)]",
        blur
          ? "keno-glass"
          : "bg-[var(--glass-bg-fallback)] shadow-[inset_0_1px_0_0_var(--glass-highlight)]",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

interface SpotlightCardProps extends GlassCardProps {
  spotlightColor?: "blue" | "yellow";
}

/**
 * Glass card with cursor-follow radial spotlight updated via requestAnimationFrame.
 * Automatically degrades to static glass on coarse pointers or reduced motion.
 */
export function SpotlightCard({
  children,
  spotlightColor = "blue",
  blur = true,
  className,
  ...props
}: SpotlightCardProps): ReactElement {
  const cardRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const coordsRef = useRef<{ x: number; y: number }>({ x: 50, y: 20 });

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  function handleMouseMove(event: MouseEvent<HTMLDivElement>): void {
    const el = cardRef.current;
    if (!el) return;
    if (
      typeof window !== "undefined" &&
      (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        window.matchMedia("(pointer: coarse)").matches)
    ) {
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    coordsRef.current = {
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
    };

    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        const target = cardRef.current;
        if (!target) return;
        target.style.setProperty("--mx", `${coordsRef.current.x.toFixed(1)}%`);
        target.style.setProperty("--my", `${coordsRef.current.y.toFixed(1)}%`);
      });
    }
  }

  const spotlightTint =
    spotlightColor === "yellow"
      ? "rgba(255, 210, 31, 0.14)"
      : "rgba(59, 130, 246, 0.16)";

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-[var(--glass-border)] shadow-[var(--shadow-md)] transition-colors duration-300",
        blur
          ? "keno-glass"
          : "bg-[var(--glass-bg-fallback)] shadow-[inset_0_1px_0_0_var(--glass-highlight)]",
        className,
      )}
      {...props}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(280px circle at var(--mx, 50%) var(--my, 20%), ${spotlightTint}, transparent 72%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
