import { setRequestLocale } from "next-intl/server";
import type { ReactElement } from "react";
import { KenoPauseView } from "@/components/shield/keno-pause-view";
import { getOfficialBankContactUrl } from "@/lib/ai/prompts";
import { requireBankUser } from "@/lib/bank";

export const dynamic = "force-dynamic";

interface KenoPausePageProps {
  params: Promise<{ locale: string }>;
}

export default async function KenoPausePage({
  params,
}: KenoPausePageProps): Promise<ReactElement> {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await requireBankUser(locale);
  const officialContactUrl = getOfficialBankContactUrl();

  return (
    <KenoPauseView
      officialContactUrl={officialContactUrl}
      enrolledDeviceHash={user.enrolledDeviceHash}
    />
  );
}
