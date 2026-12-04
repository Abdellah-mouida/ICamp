import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactElement } from "react";
import { DashboardView } from "@/components/bank/dashboard-view";
import { Card, CardContent } from "@/components/ui/card";
import { getBankUserContext, requireBankUser } from "@/lib/bank";

export const dynamic = "force-dynamic";

interface DashboardPageProps {
  params: Promise<{ locale: string }>;
}

export default async function DashboardPage({
  params,
}: DashboardPageProps): Promise<ReactElement> {
  const { locale } = await params;
  setRequestLocale(locale);

  const sessionUser = await requireBankUser(locale);
  const { data, dbError } = await getBankUserContext(sessionUser.id);
  const t = await getTranslations("bank.dashboard");

  if (dbError || !data) {
    return (
      <Card className="border-dangerous/30 bg-dangerous-soft">
        <CardContent className="p-6 text-sm text-text">{t("loadError")}</CardContent>
      </Card>
    );
  }

  return <DashboardView context={data} />;
}
