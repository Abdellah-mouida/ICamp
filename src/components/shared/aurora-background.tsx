import type { ReactElement, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface AuroraBackgroundProps {
  children?: ReactNode;
  className?: string;
  showGrid?: boolean;
  showOrbs?: boolean;
}

/**
 * Dark-first Keno hero/section atmosphere:
 * - 3 stacked radial gradients (Keno blue, deep indigo, faint pause yellow)
 * - Up to 2 static blurred orbs (transform-only drift, hidden on <640px for mobile budget)
 * - Radial-masked grid + subtle 4% SVG grain
 */
export function AuroraBackground({
  children,
  className,
  showGrid = true,
  showOrbs = true,
}: AuroraBackgroundProps): ReactElement {
  return (
    <div className={cn("relative isolate overflow-hidden", className)}>
      {/* Stacked radial aurora gradients */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20"
        style={{
          backgroundImage: [
            "radial-gradient(62% 52% at 14% 12%, rgba(37, 99, 235, 0.24), transparent 72%)",
            "radial-gradient(50% 48% at 54% 40%, rgba(71, 21, 233, 0.18), transparent 74%)",
            "radial-gradient(44% 40% at 86% 84%, rgba(255, 210, 31, 0.10), transparent 72%)",
          ].join(", "),
        }}
      />

      {/* Fading grid masked by radial mask */}
      {showGrid ? (
        <div
          aria-hidden="true"
          className="keno-aurora-grid pointer-events-none absolute inset-0 -z-20 opacity-45 dark:opacity-35"
        />
      ) : null}

      {/* Max 2 static blurred orbs (transform-only animation, disabled on mobile/reduced-motion) */}
      {showOrbs ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 hidden sm:block"
        >
          <div
            className="keno-orb-a absolute -top-24 start-[6%] h-[340px] w-[340px] rounded-full opacity-25 blur-[96px]"
            style={{
              background:
                "radial-gradient(circle, var(--keno-blue) 0%, transparent 70%)",
            }}
          />
          <div
            className="keno-orb-b absolute -bottom-24 end-[8%] h-[280px] w-[280px] rounded-full opacity-15 blur-[96px]"
            style={{
              background:
                "radial-gradient(circle, var(--keno-yellow) 0%, transparent 72%)",
            }}
          />
        </div>
      ) : null}

      {/* Subtle 3.5% SVG grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.035] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 160 160' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      {children}
    </div>
  );
}
