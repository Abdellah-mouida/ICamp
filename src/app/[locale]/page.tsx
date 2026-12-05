import { setRequestLocale } from "next-intl/server";
import dynamic from "next/dynamic";
import type { ReactElement } from "react";
import { Footer } from "@/components/landing/footer";
import { HeroSection } from "@/components/landing/hero-section";
import { Navbar } from "@/components/landing/navbar";
import { ProblemSection } from "@/components/landing/problem-section";
import { ScrollDotProgress } from "@/components/shared/scroll-dot-progress";
import { getTeamMembers } from "@/lib/team";

const CriticalMomentSection = dynamic(() =>
  import("@/components/landing/critical-moment-section").then(
    (m) => m.CriticalMomentSection,
  ),
);
const ModulesSection = dynamic(() =>
  import("@/components/landing/modules-section").then((m) => m.ModulesSection),
);
const HumanLoopSection = dynamic(() =>
  import("@/components/landing/human-loop-section").then(
    (m) => m.HumanLoopSection,
  ),
);
const LiveDemoSection = dynamic(() =>
  import("@/components/landing/live-demo-section").then((m) => m.LiveDemoSection),
);
const GoldenReflexesSection = dynamic(() =>
  import("@/components/landing/golden-reflexes-section").then(
    (m) => m.GoldenReflexesSection,
  ),
);
const BankTeaserSection = dynamic(() =>
  import("@/components/landing/bank-teaser-section").then(
    (m) => m.BankTeaserSection,
  ),
);
const TeamSection = dynamic(() =>
  import("@/components/landing/team-section").then((m) => m.TeamSection),
);
const SponsorsSection = dynamic(() =>
  import("@/components/landing/sponsors-section").then((m) => m.SponsorsSection),
);

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export default async function HomePage({
  params,
}: HomePageProps): Promise<ReactElement> {
  const { locale } = await params;
  setRequestLocale(locale);

  const members = await getTeamMembers();

  return (
    <div className="flex min-h-screen flex-col bg-bg text-text">
      <ScrollDotProgress />
      <Navbar />
      <main id="main-content" className="flex-1">
        <HeroSection />
        <ProblemSection />
        <CriticalMomentSection />
        <ModulesSection />
        <HumanLoopSection />
        <LiveDemoSection />
        <GoldenReflexesSection />
        <BankTeaserSection />
        <TeamSection members={members} />
        <SponsorsSection />
      </main>
      <Footer />
    </div>
  );
}
