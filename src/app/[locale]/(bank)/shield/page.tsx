import { type ReactElement } from "react";
import { ScamAnalyzer } from "@/components/shield/scam-analyzer";
import { getOfficialBankContactUrl } from "@/lib/ai/prompts";
import { requireBankUser } from "@/lib/bank";

export default async function ShieldPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<ReactElement> {
  const { locale } = await params;
  await requireBankUser(locale);
  const officialContactUrl = getOfficialBankContactUrl();

  return <ScamAnalyzer officialContactUrl={officialContactUrl} />;
}
