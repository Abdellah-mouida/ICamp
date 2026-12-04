"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import type { ReactElement } from "react";
import { Marquee } from "@/components/motion/marquee";
import { Reveal } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";

export function SponsorsSection(): ReactElement {
  const t = useTranslations("sponsors");

  const logos = [
    {
      src: "/logos/attijariwafa-fondation.svg",
      alt: "Fondation Attijariwafa bank",
      width: 220,
      height: 56,
    },
    {
      src: "/logos/inzaj.svg",
      alt: "INZAJ",
      width: 170,
      height: 56,
    },
    {
      src: "/logos/icamp.svg",
      alt: "iCamp",
      width: 170,
      height: 56,
    },
  ];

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

        <div className="mt-8 rounded-xl border border-border bg-card/70 px-4 py-4">
          <Marquee duration={24}>
            {logos.map((logo) => (
              <div
                key={logo.src}
                className="flex items-center justify-center px-6"
              >
                <Image
                  src={logo.src}
                  alt={logo.alt}
                  width={logo.width}
                  height={logo.height}
                  className="h-11 w-auto object-contain sm:h-12"
                />
              </div>
            ))}
          </Marquee>
        </div>
      </div>
    </section>
  );
}
