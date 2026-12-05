import type { ReactElement, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface GradientTextProps {
  children: ReactNode;
  className?: string;
}

export function GradientText({
  children,
  className,
}: GradientTextProps): ReactElement {
  return (
    <span
      className={cn(
        "bg-gradient-to-r from-[var(--keno-blue)] via-[#60A5FA] to-[var(--keno-yellow)] bg-clip-text text-transparent",
        className,
      )}
    >
      {children}
    </span>
  );
}
