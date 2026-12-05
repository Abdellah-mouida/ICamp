"use client";

import { Menu } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactElement, useEffect, useState } from "react";
import { Magnetic } from "@/components/motion/magnetic";
import { KenoMark } from "@/components/shared/keno-mark";
import { SponsorLogos } from "@/components/shared/sponsor-logos";
import { Button } from "@/components/ui/button";
import { LocaleSwitcher } from "@/components/ui/locale-switcher";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export function Navbar(): ReactElement {
  const tNav = useTranslations("nav");
  const tBrand = useTranslations("brand");
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onScroll(): void {
      setScrolled(window.scrollY > 24);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const anchorPrefix = isHome ? "" : "/";

  const links = [
    { href: `${anchorPrefix}#problem`, label: tNav("problem"), external: false },
    {
      href: `${anchorPrefix}#critical-moment`,
      label: tNav("criticalMoment"),
      external: false,
    },
    { href: `${anchorPrefix}#modules`, label: tNav("modules"), external: false },
    { href: `${anchorPrefix}#demo`, label: tNav("demo"), external: false },
    { href: "/projet", label: tNav("projet"), external: true },
    { href: `${anchorPrefix}#team`, label: tNav("team"), external: false },
  ];

  return (
    <header
      className={cn(
        "keno-glass sticky top-0 z-40 border-x-0 border-t-0 transition-all duration-300",
        scrolled ? "shadow-md" : "shadow-none",
      )}
    >
      <div
        className={cn(
          "mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 transition-all duration-300 sm:px-6 lg:px-8",
          scrolled ? "h-14" : "h-16",
        )}
      >
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex min-h-[44px] items-center gap-2.5 rounded-xl focus-visible:outline-none"
          >
            <KenoMark size="sm" pulse />
            <span className="font-heading text-base font-extrabold tracking-tight text-text sm:text-lg">
              {tBrand("name")}
            </span>
          </Link>

          <div className="hidden items-center border-s border-border ps-3 xl:flex">
            <SponsorLogos size="sm" priority />
          </div>
        </div>

        <nav
          aria-label={tNav("primaryNav")}
          className="hidden items-center gap-0.5 lg:flex"
        >
          {links.map((item) =>
            item.external ? (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex min-h-[44px] items-center rounded-xl px-2.5 text-sm font-medium transition-colors",
                  pathname === "/projet"
                    ? "bg-brand-soft font-semibold text-brand"
                    : "text-muted hover:text-text",
                )}
              >
                {item.label}
              </Link>
            ) : (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex min-h-[44px] items-center rounded-xl px-2.5 text-sm font-medium text-muted transition-colors hover:text-text"
              >
                {item.label}
              </a>
            ),
          )}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <LocaleSwitcher />
          <ThemeToggle />
          <Magnetic>
            <Button
              asChild
              className="brand-gradient min-h-[44px] rounded-xl px-4 font-semibold text-white shadow-brand transition-transform hover:brightness-110"
            >
              <Link href="/demo">{tNav("tryDemo")}</Link>
            </Button>
          </Magnetic>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="min-h-[44px] min-w-[44px] rounded-xl border-border bg-surface text-text"
                aria-label={tNav("openMenu")}
              >
                <Menu className="size-5" strokeWidth={1.75} aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[85vw] max-w-sm bg-surface">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2 font-heading text-start text-lg font-bold">
                  <KenoMark size="xs" />
                  <span>{tBrand("name")}</span>
                </SheetTitle>
              </SheetHeader>
              <div className="mt-6 flex flex-col gap-4">
                <nav aria-label={tNav("mobileNav")} className="flex flex-col gap-1">
                  {links.map((item) =>
                    item.external ? (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className="flex min-h-[44px] items-center rounded-xl px-3 text-base font-medium text-text hover:bg-card"
                      >
                        {item.label}
                      </Link>
                    ) : (
                      <a
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className="flex min-h-[44px] items-center rounded-xl px-3 text-base font-medium text-text hover:bg-card"
                      >
                        {item.label}
                      </a>
                    ),
                  )}
                </nav>
                <div className="border-t border-border pt-4">
                  <LocaleSwitcher />
                </div>
                <Button
                  asChild
                  className="brand-gradient min-h-[44px] w-full rounded-xl font-semibold text-white"
                  onClick={() => setOpen(false)}
                >
                  <Link href="/demo">{tNav("tryDemo")}</Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="min-h-[44px] w-full rounded-xl border-border bg-card font-semibold text-text"
                  onClick={() => setOpen(false)}
                >
                  <Link href="/demo/jury">{tNav("juryMode")}</Link>
                </Button>
                <div className="border-t border-border pt-4">
                  <SponsorLogos size="sm" />
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
