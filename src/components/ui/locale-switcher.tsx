"use client";

import { Globe } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { type AppLocale, routing } from "@/i18n/routing";
import { cn } from "@/lib/utils";

const LOCALE_LABELS: Record<AppLocale, string> = {
  fr: "FR",
  en: "EN",
  ar: "العربية",
};

export function LocaleSwitcher(): ReactElement {
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations("controls");

  return (
    <div
      className="inline-flex items-center gap-1 rounded-md border border-border bg-surface p-1"
      role="group"
      aria-label={t("localeLabel")}
    >
      <Globe
        className="ms-2 size-4 text-muted"
        strokeWidth={1.75}
        aria-hidden="true"
      />
      {routing.locales.map((item) => {
        const active = item === locale;
        return (
          <button
            key={item}
            type="button"
            onClick={() => router.replace(pathname, { locale: item })}
            aria-pressed={active}
            className={cn(
              "min-h-[36px] min-w-[40px] rounded-sm px-2.5 text-xs font-semibold transition-colors",
              active
                ? "brand-gradient text-white"
                : "text-muted hover:text-text"
            )}
          >
            {LOCALE_LABELS[item]}
          </button>
        );
      })}
    </div>
  );
}
