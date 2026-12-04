"use client";

import { Menu, Shield } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { type ReactElement, useEffect, useState } from "react";
import { Magnetic } from "@/components/motion/magnetic";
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
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export function Navbar(): ReactElement {
  const tNav = useTranslations("nav");
  const tBrand = useTranslations("brand");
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

  const links = [
    { href: "#problem", label: tNav("problem") },
    { href: "#solution", label: tNav("solution") },
    { href: "#features", label: tNav("features") },
    { href: "#demo", label: tNav("demo") },
    { href: "#team", label: tNav("team") },
  ];

  return (
    <header
      className={cn(
        "glass-surface sticky top-0 z-40 transition-all duration-300",
        scrolled ? "shadow-md" : "shadow-none"
      )}
    >
      <div
        className={cn(
          "mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 transition-all duration-300 sm:px-6 lg:px-8",
          scrolled ? "h-14" : "h-16"
        )}
      >
        <div className="flex items-center gap-3">
          <a
            href="#top"
            className="flex min-h-[44px] items-center gap-2.5 rounded-md focus-visible:outline-none"
          >
            <span className="brand-gradient flex size-9 shrink-0 items-center justify-center rounded-md text-white shadow-sm">
              <Shield className="size-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span className="font-heading text-base font-bold tracking-tight sm:text-lg">
              {tBrand("name")}
            </span>
          </a>

          <div className="hidden items-center gap-2 border-s border-border ps-3 xl:flex">
            <Image
              src="/logos/attijariwafa-fondation.svg"
              alt="Fondation Attijariwafa bank"
              width={110}
              height={28}
              className="h-7 w-auto object-contain"
            />
            <Image
              src="/logos/inzaj.svg"
              alt="INZAJ"
              width={78}
              height={28}
              className="h-7 w-auto object-contain"
            />
            <Image
              src="/logos/icamp.svg"
              alt="iCamp"
              width={78}
              height={28}
              className="h-7 w-auto object-contain"
            />
          </div>
        </div>

        <nav
          aria-label={tNav("primaryNav")}
          className="hidden items-center gap-1 lg:flex"
        >
          {links.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="inline-flex min-h-[44px] items-center rounded-md px-3 text-sm font-medium text-muted transition-colors hover:text-text"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <LocaleSwitcher />
          <ThemeToggle />
          <Magnetic>
            <Button
              asChild
              className="brand-gradient min-h-[44px] rounded-md px-4 font-semibold text-white shadow-sm transition-transform hover:brightness-105"
            >
              <Link href="/login">{tNav("tryDemo")}</Link>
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
                className="min-h-[44px] min-w-[44px] border-border bg-surface text-text"
                aria-label={tNav("openMenu")}
              >
                <Menu className="size-5" strokeWidth={1.75} aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[85vw] max-w-sm bg-surface">
              <SheetHeader>
                <SheetTitle className="font-heading text-start text-lg font-bold">
                  {tBrand("name")}
                </SheetTitle>
              </SheetHeader>
              <div className="mt-6 flex flex-col gap-4">
                <nav aria-label={tNav("mobileNav")} className="flex flex-col gap-1">
                  {links.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="flex min-h-[44px] items-center rounded-md px-3 text-base font-medium text-text hover:bg-card"
                    >
                      {item.label}
                    </a>
                  ))}
                </nav>
                <div className="border-t border-border pt-4">
                  <LocaleSwitcher />
                </div>
                <Button
                  asChild
                  className="brand-gradient min-h-[44px] w-full rounded-md font-semibold text-white"
                  onClick={() => setOpen(false)}
                >
                  <Link href="/login">{tNav("tryDemo")}</Link>
                </Button>
                <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
                  <Image
                    src="/logos/attijariwafa-fondation.svg"
                    alt="Fondation Attijariwafa bank"
                    width={110}
                    height={28}
                    className="h-7 w-auto object-contain"
                  />
                  <Image
                    src="/logos/inzaj.svg"
                    alt="INZAJ"
                    width={78}
                    height={28}
                    className="h-7 w-auto object-contain"
                  />
                  <Image
                    src="/logos/icamp.svg"
                    alt="iCamp"
                    width={78}
                    height={28}
                    className="h-7 w-auto object-contain"
                  />
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
