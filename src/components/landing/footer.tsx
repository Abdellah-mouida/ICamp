import { Shield } from "lucide-react";
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import type { ReactElement } from "react";
import { Link } from "@/i18n/navigation";

export async function Footer(): Promise<ReactElement> {
  const tFooter = await getTranslations("footer");
  const tBrand = await getTranslations("brand");

  return (
    <footer className="border-t border-border bg-surface py-12">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            <span className="brand-gradient flex size-9 items-center justify-center rounded-md text-white">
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
            <a href="#problem" className="hover:text-text">
              {tFooter("links.problem")}
            </a>
            <a href="#solution" className="hover:text-text">
              {tFooter("links.solution")}
            </a>
            <a href="#demo" className="hover:text-text">
              {tFooter("links.demo")}
            </a>
            <a href="#team" className="hover:text-text">
              {tFooter("links.team")}
            </a>
            <Link
              href="/team/manage"
              className="text-muted/80 underline-offset-4 hover:text-text hover:underline"
            >
              {tFooter("links.manageTeam")}
            </Link>
          </nav>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-6 border-t border-border pt-6">
          <p className="max-w-2xl text-xs leading-relaxed text-muted">
            {tFooter("disclaimer")}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Image
              src="/logos/attijariwafa-fondation.svg"
              alt="Fondation Attijariwafa bank"
              width={130}
              height={34}
              className="h-8 w-auto object-contain"
            />
            <Image
              src="/logos/inzaj.svg"
              alt="INZAJ"
              width={96}
              height={34}
              className="h-8 w-auto object-contain"
            />
            <Image
              src="/logos/icamp.svg"
              alt="iCamp"
              width={96}
              height={34}
              className="h-8 w-auto object-contain"
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
