import { setRequestLocale } from "next-intl/server";
import type { ReactElement } from "react";
import { LinkChecker } from "@/components/shield/link-checker";
import { getOfficialBankContactUrl } from "@/lib/ai/prompts";
import { requireBankUser } from "@/lib/bank";

export const dynamic = "force-dynamic";

interface KenoLinkPageProps {
  params: Promise<{ locale: string }>;
}

export default async function KenoLinkPage({
  params,
}: KenoLinkPageProps): Promise<ReactElement> {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireBankUser(locale);
  const officialContactUrl = getOfficialBankContactUrl();

  return <LinkChecker officialContactUrl={officialContactUrl} />;
}
