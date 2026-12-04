import type { ReactElement, ReactNode } from "react";
import { BankShell } from "@/components/bank/bank-shell";
import { getOfficialBankContactUrl } from "@/lib/ai/prompts";
import { getBankSessionUser } from "@/lib/bank";

export const dynamic = "force-dynamic";

interface BankLayoutProps {
  children: ReactNode;
}

export default async function BankLayout({
  children,
}: BankLayoutProps): Promise<ReactElement> {
  const user = await getBankSessionUser();
  const officialContactUrl = getOfficialBankContactUrl();

  return (
    <BankShell user={user} officialContactUrl={officialContactUrl}>
      {children}
    </BankShell>
  );
}
