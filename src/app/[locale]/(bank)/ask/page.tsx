import { setRequestLocale } from "next-intl/server";
import type { ReactElement } from "react";
import { AiCoach } from "@/components/shield/ai-coach";
import { getLatestUserAnalysis, requireBankUser } from "@/lib/bank";

export const dynamic = "force-dynamic";

interface AskPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ analysisId?: string }>;
}

export default async function AskPage({
  params,
  searchParams,
}: AskPageProps): Promise<ReactElement> {
  const { locale } = await params;
  setRequestLocale(locale);
  const { analysisId } = await searchParams;
  const user = await requireBankUser(locale);
  const lastAnalysis = await getLatestUserAnalysis(user.id, analysisId);

  return (
    <AiCoach
      lastAnalysis={lastAnalysis}
      initialProfile={user.profile}
      initialSecurityScore={user.securityScore}
      enrolledDeviceHash={user.enrolledDeviceHash}
    />
  );
}
