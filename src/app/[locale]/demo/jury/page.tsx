import type { ReactElement } from "react";
import { JuryPresentation } from "@/components/demo/jury-presentation";
import { getTeamMembers } from "@/lib/team";

export const dynamic = "force-dynamic";

export default async function JuryPage(): Promise<ReactElement> {
  const teamMembers = await getTeamMembers();
  return <JuryPresentation teamMembers={teamMembers} />;
}
