import Image from "next/image";
import type { ReactElement } from "react";
import { ICampWordmark } from "@/components/shared/icamp-wordmark";
import { cn } from "@/lib/utils";

export const SPONSOR_LOGOS = {
  attijariwafa: {
    src: "/logos/attijariwafa-fondation.png",
    alt: "Fondation Attijariwafa bank",
    width: 701,
    height: 160,
  },
  injaz: {
    src: "/logos/injaz-maroc.png",
    alt: "INJAZ Al Maghrib",
    width: 639,
    height: 160,
  },
} as const;

interface SponsorLogosProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
  priority?: boolean;
}

export function SponsorLogos({
  size = "md",
  showWordmark = true,
  className,
  priority = false,
}: SponsorLogosProps): ReactElement {
  const heightClass = {
    sm: "h-6 w-auto",
    md: "h-8 w-auto",
    lg: "h-10 w-auto sm:h-12",
  }[size];

  const chipPadding = {
    sm: "dark:px-2 dark:py-0.5 dark:rounded-lg",
    md: "dark:px-2.5 dark:py-1 dark:rounded-xl",
    lg: "dark:px-3.5 dark:py-1.5 dark:rounded-2xl",
  }[size];

  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      <span
        className={cn(
          "inline-flex items-center transition-colors dark:bg-white dark:shadow-xs",
          chipPadding,
        )}
      >
        <Image
          src={SPONSOR_LOGOS.attijariwafa.src}
          alt={SPONSOR_LOGOS.attijariwafa.alt}
          width={SPONSOR_LOGOS.attijariwafa.width}
          height={SPONSOR_LOGOS.attijariwafa.height}
          priority={priority}
          className={cn("object-contain", heightClass)}
        />
      </span>
      <span
        className={cn(
          "inline-flex items-center transition-colors dark:bg-white dark:shadow-xs",
          chipPadding,
        )}
      >
        <Image
          src={SPONSOR_LOGOS.injaz.src}
          alt={SPONSOR_LOGOS.injaz.alt}
          width={SPONSOR_LOGOS.injaz.width}
          height={SPONSOR_LOGOS.injaz.height}
          priority={priority}
          className={cn("object-contain", heightClass)}
        />
      </span>
      {showWordmark ? <ICampWordmark size={size} /> : null}
    </div>
  );
}
