import { Shield } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { ReactElement } from "react";
import { SponsorLogos } from "@/components/shared/sponsor-logos";
import { Link } from "@/i18n/navigation";

export async function Footer(): Promise<ReactElement> {
  const tFooter = await getTranslations("footer");
  const tBrand = await getTranslations("brand");

  return (
    <footer className="border-t border-border bg-surface py-12">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            <span className="brand-gradient flex size-9 items-center justify-center rounded-xl text-white">
              <Shield className="size-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div>
              <p className="font-heading text-base font-bold text-text">
                {tBrand("name")}
              </p>
              <p className="text-xs text-muted">{tFooter("builtBy")}</p>
            </div>
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-4 text-sm text-muted"
          >
            <Link href="/projet" className="min-h-[44px] inline-flex items-center hover:text-text">
              {tFooter("links.projet")}
            </Link>
            <Link href="/demo" className="min-h-[44px] inline-flex items-center hover:text-text">
              {tFooter("links.demo")}
            </Link>
            <Link href="/demo/jury" className="min-h-[44px] inline-flex items-center hover:text-text">
              {tFooter("links.jury")}
            </Link>
            <Link
              href="/team/manage"
              className="min-h-[44px] inline-flex items-center text-muted/80 underline-offset-4 hover:text-text hover:underline"
            >
              {tFooter("links.manageTeam")}
            </Link>
          </nav>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-6 border-t border-border pt-6">
          <p className="max-w-2xl text-xs leading-relaxed text-muted">
            {tFooter("disclaimer")}
          </p>
          <SponsorLogos size="md" />
        </div>
      </div>
    </footer>
  );
}
