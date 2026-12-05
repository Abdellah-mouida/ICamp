import { ArrowLeft } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { ReactElement } from "react";
import { AuroraBackground } from "@/components/shared/aurora-background";
import { KenoMark } from "@/components/shared/keno-mark";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export default async function NotFoundPage(): Promise<ReactElement> {
  const t = await getTranslations("notFound");

  return (
    <AuroraBackground className="flex min-h-[75vh] items-center justify-center px-4 py-16">
      <main id="main-content" className="w-full max-w-md">
        <div className="keno-glass rounded-3xl border border-border p-8 text-center shadow-2xl">
          <div className="mx-auto flex justify-center">
            <KenoMark size="lg" pulse />
          </div>
          <Badge
            variant="outline"
            className="mt-4 border-[var(--keno-yellow)]/50 bg-[var(--keno-yellow-soft)] text-xs font-semibold text-text"
          >
            {t("badge")}
          </Badge>
          <h1 className="mt-3 font-heading text-2xl font-bold text-text">
            {t("title")}
          </h1>
          <p className="mt-2 text-sm text-muted">{t("description")}</p>
          <Button
            asChild
            className="brand-gradient mt-6 min-h-[44px] rounded-xl px-5 font-semibold text-white"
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
    </AuroraBackground>
  );
}
