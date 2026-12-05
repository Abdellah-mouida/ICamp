import type { ReactElement } from "react";
import { CallGuardian } from "@/components/shield/call-guardian";
import { getOfficialBankContactUrl } from "@/lib/ai/prompts";
import { requireBankUser } from "@/lib/bank";

export const dynamic = "force-dynamic";

interface CallGuardianPageProps {
  params: Promise<{ locale: string }>;
}

export default async function CallGuardianPage({
  params,
}: CallGuardianPageProps): Promise<ReactElement> {
  const { locale } = await params;
  await requireBankUser(locale);
  const officialContactUrl = getOfficialBankContactUrl();

  return <CallGuardian officialContactUrl={officialContactUrl} />;
}
