import type { Metadata } from "next";
import { Cairo, Inter, Plus_Jakarta_Sans } from "next/font/google";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { ReactElement, ReactNode } from "react";
import { LenisProvider } from "@/components/motion/lenis-provider";
import { PageTransition } from "@/components/motion/page-transition";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { OfflineNotice } from "@/components/shared/offline-notice";
import { WarmupPing } from "@/components/shared/warmup-ping";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { routing } from "@/i18n/routing";
import "@/styles/globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-cairo",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://keno-icamp.vercel.app",
  ),
  title: "Keno — La pause qui vous protège.",
  description:
    "Assistant IA anti-arnaque bancaire (Banque Démo) — Keno Call, Keno Link & QR et Keno Pause. STOP · VÉRIFIER · SIGNALER.",
  openGraph: {
    title: "Keno — La pause qui vous protège.",
    description:
      "Un doute ? Vérifiez avant d'agir. Keno Call, Keno Link & QR et Keno Pause dans Banque Démo.",
    images: [{ url: "/og-keno.png", width: 1200, height: 630, alt: "Keno — La pause qui vous protège." }],
  },
};

export function generateStaticParams(): Array<{ locale: string }> {
  return routing.locales.map((locale) => ({ locale }));
}

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps): Promise<ReactElement> {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();
  const tControls = await getTranslations({ locale, namespace: "controls" });
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <html
      lang={locale}
      dir={dir}
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${inter.variable} ${cairo.variable}`}
    >
      <body className="min-h-screen bg-bg text-text antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-text focus:shadow-lg"
        >
          {tControls("skipToContent")}
        </a>
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem={false}
            disableTransitionOnChange
          >
            <TooltipProvider>
              <WarmupPing />
              <OfflineNotice />
              <LenisProvider>
                <PageTransition>{children}</PageTransition>
              </LenisProvider>
              <Toaster />
            </TooltipProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
