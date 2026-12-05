import { permanentRedirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function LegacyShieldRedirectPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<never> {
  const { locale } = await params;
  permanentRedirect(`/${locale}/link-checker`);
}
