"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import type { ReactElement } from "react";
import { Marquee } from "@/components/motion/marquee";
import { Reveal } from "@/components/motion/reveal";
import { ICampWordmark } from "@/components/shared/icamp-wordmark";
import { SPONSOR_LOGOS } from "@/components/shared/sponsor-logos";
import { Badge } from "@/components/ui/badge";

export function SponsorsSection(): ReactElement {
  const t = useTranslations("sponsors");

  return (
    <section className="border-t border-border py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl space-y-3 text-center">
          <Badge
            variant="outline"
            className="border-border bg-surface text-xs font-semibold text-muted"
          >
            {t("eyebrow")}
          </Badge>
          <h2 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
            {t("title")}
          </h2>
          <p className="text-sm text-muted sm:text-base">{t("thanks")}</p>
        </Reveal>

        <div className="mt-8 rounded-2xl border border-border bg-card/80 px-4 py-5">
          <Marquee duration={24}>
            <div className="flex items-center justify-center px-6">
              <span className="inline-flex items-center dark:rounded-2xl dark:bg-white dark:px-3.5 dark:py-1.5">
                <Image
                  src={SPONSOR_LOGOS.attijariwafa.src}
                  alt={SPONSOR_LOGOS.attijariwafa.alt}
                  width={SPONSOR_LOGOS.attijariwafa.width}
                  height={SPONSOR_LOGOS.attijariwafa.height}
                  className="h-11 w-auto object-contain sm:h-12"
                />
              </span>
            </div>
            <div className="flex items-center justify-center px-6">
              <span className="inline-flex items-center dark:rounded-2xl dark:bg-white dark:px-3.5 dark:py-1.5">
                <Image
                  src={SPONSOR_LOGOS.injaz.src}
                  alt={SPONSOR_LOGOS.injaz.alt}
                  width={SPONSOR_LOGOS.injaz.width}
                  height={SPONSOR_LOGOS.injaz.height}
                  className="h-11 w-auto object-contain sm:h-12"
                />
              </span>
            </div>
            <div className="flex items-center justify-center px-6">
              <ICampWordmark size="lg" />
            </div>
          </Marquee>
        </div>
      </div>
    </section>
  );
}
