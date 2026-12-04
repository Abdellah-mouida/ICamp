import { ArrowLeft, ShieldAlert } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { ReactElement } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export default async function NotFoundPage(): Promise<ReactElement> {
  const t = await getTranslations("notFound");

  return (
    <main
      id="main-content"
      className="flex min-h-[75vh] items-center justify-center px-4 py-16"
    >
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-lg">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-suspicious/30 bg-suspicious-soft">
          <ShieldAlert
            className="size-7 text-suspicious"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </div>
        <Badge
          variant="outline"
          className="mt-4 border-border bg-surface text-xs font-semibold text-muted"
        >
          {t("badge")}
        </Badge>
        <h1 className="mt-3 font-heading text-2xl font-bold text-text">
          {t("title")}
        </h1>
        <p className="mt-2 text-sm text-muted">{t("description")}</p>
        <Button
          asChild
          className="brand-gradient mt-6 min-h-[44px] rounded-md px-5 font-semibold text-white"
        >
          <Link href="/">
            <ArrowLeft
              className="me-2 size-4 rtl:rotate-180"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            {t("backHome")}
          </Link>
        </Button>
      </div>
    </main>
  );
}
