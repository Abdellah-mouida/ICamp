"use client";

import { LayoutDashboard, RotateCcw, ShieldAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactElement, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

interface BankErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function BankErrorPage({
  error,
  reset,
}: BankErrorPageProps): ReactElement {
  const t = useTranslations("errors");

  useEffect(() => {
    console.error("[bank/error]", error.message);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-lg">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-dangerous/30 bg-dangerous-soft">
          <ShieldAlert
            className="size-7 text-dangerous"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </div>
        <h1 className="mt-4 font-heading text-2xl font-bold text-text">
          {t("title")}
        </h1>
        <p className="mt-2 text-sm text-muted">{t("description")}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button
            type="button"
            onClick={reset}
            className="brand-gradient min-h-[44px] rounded-md px-5 font-semibold text-white"
          >
            <RotateCcw className="me-2 size-4" strokeWidth={1.75} aria-hidden="true" />
            {t("retry")}
          </Button>
          <Button
            asChild
            variant="outline"
            className="min-h-[44px] border-border bg-surface text-text"
          >
            <Link href="/dashboard">
              <LayoutDashboard className="me-2 size-4" strokeWidth={1.75} aria-hidden="true" />
              {t("backDashboard")}
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
