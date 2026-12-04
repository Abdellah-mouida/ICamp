import { setRequestLocale } from "next-intl/server";
import type { ReactElement } from "react";
import { PersonaLogin } from "@/components/bank/persona-login";
import { getDemoPersonas } from "@/lib/bank";

export const dynamic = "force-dynamic";

interface LoginPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string }>;
}

export default async function LoginPage({
  params,
  searchParams,
}: LoginPageProps): Promise<ReactElement> {
  const { locale } = await params;
  const { next } = await searchParams;
  setRequestLocale(locale);

  const { personas, dbError } = await getDemoPersonas();

  return <PersonaLogin personas={personas} dbError={dbError} nextPath={next} />;
}
