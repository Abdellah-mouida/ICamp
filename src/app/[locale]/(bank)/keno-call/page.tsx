import { setRequestLocale } from "next-intl/server";
import type { ReactElement } from "react";
import { CallGuardian } from "@/components/shield/call-guardian";
import { getOfficialBankContactUrl } from "@/lib/ai/prompts";
import { requireBankUser } from "@/lib/bank";

export const dynamic = "force-dynamic";

interface KenoCallPageProps {
  params: Promise<{ locale: string }>;
}

export default async function KenoCallPage({
  params,
}: KenoCallPageProps): Promise<ReactElement> {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireBankUser(locale);
  const officialContactUrl = getOfficialBankContactUrl();

  return <CallGuardian officialContactUrl={officialContactUrl} />;
}
