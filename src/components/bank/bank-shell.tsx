"use client";

import {
  ArrowLeftRight,
  BotMessageSquare,
  ChevronDown,
  Flag,
  GraduationCap,
  Home,
  LayoutDashboard,
  LogOut,
  Shield,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import type { ReactElement, ReactNode } from "react";
import { logoutDemoUserAction } from "@/app/[locale]/(bank)/login/actions";
import { QuickShieldDrawer } from "@/components/bank/quick-shield-drawer";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LocaleSwitcher } from "@/components/ui/locale-switcher";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

interface BankShellUser {
  id: string;
  name: string;
  email: string;
  persona: string;
  securityScore: number;
}

interface BankShellProps {
  user: BankShellUser | null;
  officialContactUrl: string;
  children: ReactNode;
}

function getInitials(name: string): string {
  const clean = name.replace(/\(Demo\)/gi, "").trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "WS";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
}

export function BankShell({
  user,
  officialContactUrl,
  children,
}: BankShellProps): ReactElement {
  const t = useTranslations("bank.nav");
  const tBrand = useTranslations("brand");
  const locale = useLocale() as "fr" | "en" | "ar";
  const pathname = usePathname();

  const navItems = [
    { href: "/dashboard", label: t("dashboard"), icon: LayoutDashboard },
    { href: "/transfer", label: t("transfer"), icon: ArrowLeftRight },
    { href: "/shield", label: t("shield"), icon: Shield },
    { href: "/coach", label: t("coach"), icon: BotMessageSquare },
    { href: "/academy", label: t("academy"), icon: GraduationCap },
    { href: "/reports", label: t("reports"), icon: Flag },
  ] as const;

  const mobileTabs = navItems.slice(0, 5);

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col bg-bg text-text">
        <header className="glass-surface sticky top-0 z-40 border-b border-border">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="flex min-h-[44px] items-center gap-2.5 rounded-md"
              >
                <span className="brand-gradient flex size-9 shrink-0 items-center justify-center rounded-md text-white shadow-sm">
                  <Shield className="size-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span className="font-heading text-base font-bold tracking-tight sm:text-lg">
                  {tBrand("name")}
                </span>
              </Link>

              <div className="hidden items-center gap-2 border-s border-border ps-3 md:flex">
                <Image
                  src="/logos/attijariwafa-fondation.svg"
                  alt="Fondation Attijariwafa bank"
                  width={100}
                  height={24}
                  className="h-6 w-auto object-contain"
                />
                <Image
                  src="/logos/inzaj.svg"
                  alt="INZAJ"
                  width={70}
                  height={24}
                  className="h-6 w-auto object-contain"
                />
                <Image
                  src="/logos/icamp.svg"
                  alt="iCamp"
                  width={70}
                  height={24}
                  className="h-6 w-auto object-contain"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className="hidden border-info/30 bg-info-soft text-xs font-semibold text-text sm:inline-flex"
              >
                <ShieldCheck
                  className="me-1.5 size-3.5 text-info"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                {tBrand("demoBadge")}
              </Badge>
              <LocaleSwitcher />
              <ThemeToggle />
              <Button
                asChild
                variant="outline"
                size="sm"
                className="min-h-[40px] border-border bg-surface text-text"
              >
                <Link href="/">
                  <Home className="me-1.5 size-4" strokeWidth={1.75} aria-hidden="true" />
                  <span className="hidden sm:inline">{t("backHome")}</span>
                </Link>
              </Button>
            </div>
          </div>
        </header>

        <main id="main-content" className="flex-1">{children}</main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-bg text-text">
      <header className="glass-surface sticky top-0 z-40 border-b border-border">
        <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="flex min-h-[44px] items-center gap-2.5 rounded-md"
            >
              <span className="brand-gradient flex size-9 shrink-0 items-center justify-center rounded-md text-white shadow-sm">
                <Shield className="size-5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="font-heading text-base font-bold tracking-tight sm:text-lg">
                {tBrand("name")}
              </span>
            </Link>

            <div className="hidden items-center gap-2 border-s border-border ps-3 xl:flex">
              <Image
                src="/logos/attijariwafa-fondation.svg"
                alt="Fondation Attijariwafa bank"
                width={96}
                height={24}
                className="h-6 w-auto object-contain"
              />
              <Image
                src="/logos/inzaj.svg"
                alt="INZAJ"
                width={68}
                height={24}
                className="h-6 w-auto object-contain"
              />
              <Image
                src="/logos/icamp.svg"
                alt="iCamp"
                width={68}
                height={24}
                className="h-6 w-auto object-contain"
              />
            </div>

            <Badge
              variant="outline"
              className="hidden border-info/30 bg-info-soft text-xs font-semibold text-text md:inline-flex"
            >
              <ShieldCheck
                className="me-1.5 size-3.5 text-info"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              {tBrand("demoBadge")}
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <Button
              asChild
              variant="outline"
              size="icon"
              className="min-h-[40px] min-w-[40px] border-border bg-surface text-text lg:hidden"
              aria-label={t("reports")}
            >
              <Link href="/reports">
                <Flag className="size-4" strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </Button>

            <div className="hidden sm:block">
              <LocaleSwitcher />
            </div>
            <ThemeToggle />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-[44px] gap-2 border-border bg-surface px-2.5 text-text"
                >
                  <Avatar className="size-7">
                    <AvatarFallback className="brand-gradient text-xs font-bold text-white">
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-[140px] truncate text-sm font-medium sm:inline">
                    {user.name}
                  </span>
                  <ChevronDown
                    className="size-4 text-muted"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60 bg-card">
                <DropdownMenuLabel className="space-y-0.5">
                  <p className="text-sm font-semibold text-text">{user.name}</p>
                  <p className="text-xs font-normal text-muted">{user.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/login" className="cursor-pointer">
                    <Users className="me-2 size-4" strokeWidth={1.75} />
                    <span>{t("switchPersona")}</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/" className="cursor-pointer">
                    <Home className="me-2 size-4" strokeWidth={1.75} />
                    <span>{t("backHome")}</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="cursor-pointer text-dangerous focus:text-dangerous"
                  onClick={() => void logoutDemoUserAction(locale)}
                >
                  <LogOut className="me-2 size-4" strokeWidth={1.75} />
                  <span>{t("logout")}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        <aside className="hidden w-64 shrink-0 flex-col justify-between border-e border-border bg-surface p-4 lg:flex">
          <div className="space-y-6">
            <nav aria-label="Bank navigation" className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
                      active
                        ? "brand-gradient text-white shadow-sm"
                        : "text-muted hover:bg-card hover:text-text",
                    )}
                  >
                    <Icon className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                {t("securityScore")}
              </p>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="font-heading text-2xl font-extrabold tabular-nums text-text">
                  {user.securityScore}
                </span>
                <span className="text-xs text-muted">/100</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface">
                <div
                  className="brand-gradient h-full rounded-full transition-all"
                  style={{ width: `${Math.max(0, Math.min(100, user.securityScore))}%` }}
                />
              </div>
            </div>
          </div>

          <div className="space-y-2 border-t border-border pt-4">
            <Badge
              variant="outline"
              className="w-full justify-center border-info/30 bg-info-soft py-1 text-xs font-semibold text-text"
            >
              {tBrand("demoBadge")}
            </Badge>
            <Link
              href="/"
              className="flex min-h-[40px] items-center gap-2 rounded-md px-3 text-xs font-medium text-muted hover:bg-card hover:text-text"
            >
              <Home className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>{t("backHome")}</span>
            </Link>
          </div>
        </aside>

        <main id="main-content" className="min-w-0 flex-1 pb-24 lg:pb-10">
          <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
            <div className="mb-4 flex items-center justify-between gap-2 md:hidden">
              <Badge
                variant="outline"
                className="border-info/30 bg-info-soft text-xs font-semibold text-text"
              >
                {tBrand("demoBadge")}
              </Badge>
              <LocaleSwitcher />
            </div>
            {children}
          </div>
        </main>
      </div>

      <nav
        aria-label="Mobile bank navigation"
        className="glass-surface fixed inset-x-0 bottom-0 z-30 border-t border-border lg:hidden"
      >
        <div className="grid grid-cols-5">
          {mobileTabs.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium transition-colors",
                  active ? "text-primary" : "text-muted hover:text-text",
                )}
              >
                <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
                <span className="max-w-full truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <QuickShieldDrawer officialContactUrl={officialContactUrl} />
    </div>
  );
}
