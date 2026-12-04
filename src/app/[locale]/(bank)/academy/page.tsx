import { setRequestLocale } from "next-intl/server";
import { type ReactElement } from "react";
import { AcademyView } from "@/components/shield/academy-view";
import { getOfficialBankContactUrl } from "@/lib/ai/prompts";
import { getAcademyState, requireBankUser } from "@/lib/bank";

export const dynamic = "force-dynamic";

export default async function AcademyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<ReactElement> {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await requireBankUser(locale);
  const { results } = await getAcademyState(user.id);
  const officialContactUrl = getOfficialBankContactUrl();

  return (
    <AcademyView
      initialResults={results}
      initialSecurityScore={user.securityScore}
      officialContactUrl={officialContactUrl}
    />
  );
}
