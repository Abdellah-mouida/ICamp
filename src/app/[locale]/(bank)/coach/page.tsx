import { type ReactElement } from "react";
import { AiCoach } from "@/components/shield/ai-coach";
import { getLatestUserAnalysis, requireBankUser } from "@/lib/bank";

export default async function CoachPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ analysisId?: string }>;
}): Promise<ReactElement> {
  const { locale } = await params;
  const { analysisId } = await searchParams;
  const user = await requireBankUser(locale);
  const lastAnalysis = await getLatestUserAnalysis(user.id, analysisId);

  return <AiCoach lastAnalysis={lastAnalysis} />;
}
