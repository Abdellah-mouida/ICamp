import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactElement } from "react";
import { TransferWizard } from "@/components/bank/transfer-wizard";
import { Card, CardContent } from "@/components/ui/card";
import { getOfficialBankContactUrl } from "@/lib/ai/prompts";
import { getBankUserContext, requireBankUser } from "@/lib/bank";

export const dynamic = "force-dynamic";

interface TransferPageProps {
  params: Promise<{ locale: string }>;
}

export default async function TransferPage({
  params,
}: TransferPageProps): Promise<ReactElement> {
  const { locale } = await params;
  setRequestLocale(locale);

  const sessionUser = await requireBankUser(locale);
  const { data, dbError } = await getBankUserContext(sessionUser.id);
  const t = await getTranslations("bank.transfer");
  const officialContactUrl = getOfficialBankContactUrl();

  if (dbError || !data) {
    return (
      <Card className="border-dangerous/30 bg-dangerous-soft">
        <CardContent className="p-6 text-sm text-text">{t("loadError")}</CardContent>
      </Card>
    );
  }

  return (
    <TransferWizard
      accounts={data.accounts}
      beneficiaries={data.beneficiaries}
      officialContactUrl={officialContactUrl}
      enrolledDeviceHash={data.user.enrolledDeviceHash}
    />
  );
}
