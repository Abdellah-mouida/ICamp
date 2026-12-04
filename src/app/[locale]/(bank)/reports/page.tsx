import { setRequestLocale } from "next-intl/server";
import { type ReactElement } from "react";
import { ReportsView } from "@/components/shield/reports-view";
import { getOfficialBankContactUrl } from "@/lib/ai/prompts";
import { getUserReportsData, requireBankUser } from "@/lib/bank";

export const dynamic = "force-dynamic";

export default async function ReportsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<ReactElement> {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await requireBankUser(locale);
  const { analyses, reports } = await getUserReportsData(user.id);
  const officialContactUrl = getOfficialBankContactUrl();

  return (
    <ReportsView
      initialAnalyses={analyses}
      initialReports={reports}
      officialContactUrl={officialContactUrl}
    />
  );
}
