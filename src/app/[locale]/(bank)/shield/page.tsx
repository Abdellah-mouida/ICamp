import { setRequestLocale } from "next-intl/server";
import { type ReactElement } from "react";
import { ScamAnalyzer } from "@/components/shield/scam-analyzer";
import { getOfficialBankContactUrl } from "@/lib/ai/prompts";
import { requireBankUser } from "@/lib/bank";

export const dynamic = "force-dynamic";

export default async function ShieldPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<ReactElement> {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireBankUser(locale);
  const officialContactUrl = getOfficialBankContactUrl();

  return <ScamAnalyzer officialContactUrl={officialContactUrl} />;
}
