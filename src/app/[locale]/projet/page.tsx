import { setRequestLocale } from "next-intl/server";
import type { ReactElement } from "react";
import { Footer } from "@/components/landing/footer";
import { Navbar } from "@/components/landing/navbar";
import { ProjetView } from "@/components/projet/projet-view";

interface ProjetPageProps {
  params: Promise<{ locale: string }>;
}

export default async function ProjetPage({
  params,
}: ProjetPageProps): Promise<ReactElement> {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="flex min-h-screen flex-col bg-bg text-text">
      <Navbar />
      <main id="main-content" className="flex-1">
        <ProjetView />
      </main>
      <Footer />
    </div>
  );
}
