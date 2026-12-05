"use client";

import { Home, RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactElement, useEffect } from "react";
import { AuroraBackground } from "@/components/shared/aurora-background";
import { KenoMark } from "@/components/shared/keno-mark";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function LocaleErrorPage({
  error,
  reset,
}: ErrorPageProps): ReactElement {
  const t = useTranslations("errors");

  useEffect(() => {
    console.error("[app/error]", error.message);
  }, [error]);

  return (
    <AuroraBackground className="flex min-h-[75vh] items-center justify-center px-4 py-16">
      <main id="main-content" className="w-full max-w-md">
        <div className="keno-glass rounded-3xl border border-border p-8 text-center shadow-2xl">
          <div className="mx-auto flex justify-center">
            <KenoMark size="lg" pulse />
          </div>
          <h1 className="mt-4 font-heading text-2xl font-bold text-text">
            {t("title")}
          </h1>
          <p className="mt-2 text-sm text-muted">{t("description")}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button
              type="button"
              onClick={reset}
              className="brand-gradient min-h-[44px] rounded-xl px-5 font-semibold text-white"
            >
              <RotateCcw className="me-2 size-4" strokeWidth={1.75} aria-hidden="true" />
              {t("retry")}
            </Button>
            <Button
              asChild
              variant="outline"
              className="min-h-[44px] rounded-xl border-border bg-surface text-text"
            >
              <Link href="/">
                <Home className="me-2 size-4" strokeWidth={1.75} aria-hidden="true" />
                {t("backHome")}
              </Link>
            </Button>
          </div>
        </div>
      </main>
    </AuroraBackground>
  );
}
