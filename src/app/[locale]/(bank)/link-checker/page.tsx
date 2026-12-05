import type { ReactElement } from "react";
import { LinkChecker } from "@/components/shield/link-checker";
import { getOfficialBankContactUrl } from "@/lib/ai/prompts";
import { requireBankUser } from "@/lib/bank";

export const dynamic = "force-dynamic";

interface LinkCheckerPageProps {
  params: Promise<{ locale: string }>;
}

export default async function LinkCheckerPage({
  params,
}: LinkCheckerPageProps): Promise<ReactElement> {
  const { locale } = await params;
  await requireBankUser(locale);
  const officialContactUrl = getOfficialBankContactUrl();

  return <LinkChecker officialContactUrl={officialContactUrl} />;
}
