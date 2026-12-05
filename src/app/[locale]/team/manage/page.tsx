import { setRequestLocale } from "next-intl/server";
import type { ReactElement } from "react";
import { PasscodeGate } from "@/components/team/passcode-gate";
import { TeamManager } from "@/components/team/team-manager";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { isTeamAdminAuthenticated } from "@/lib/session";
import type { TeamMemberItem } from "@/lib/team";

export const dynamic = "force-dynamic";

interface TeamManagePageProps {
  params: Promise<{ locale: string }>;
}

export default async function TeamManagePage({
  params,
}: TeamManagePageProps): Promise<ReactElement> {
  const { locale } = await params;
  setRequestLocale(locale);

  const authenticated = await isTeamAdminAuthenticated();
  if (!authenticated) {
    return (
      <main id="main-content">
        <PasscodeGate />
      </main>
    );
  }

  let members: TeamMemberItem[] = [];
  if (isDatabaseConfigured()) {
    try {
      members = await prisma.teamMember.findMany({
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
        select: {
          id: true,
          fullName: true,
          role: true,
          bio: true,
          photoUrl: true,
          linkedin: true,
          github: true,
          order: true,
        },
      });
    } catch (error) {
      console.error("[team/manage] Failed to load members:", error);
    }
  }

  return (
    <main id="main-content">
      <TeamManager initialMembers={members} />
    </main>
  );
}
