import { unstable_cache } from "next/cache";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

export const TEAM_MEMBERS_CACHE_TAG = "team-members";

export interface TeamMemberItem {
  id: string;
  fullName: string;
  role: string;
  bio: string;
  photoUrl: string | null;
  linkedin: string | null;
  github: string | null;
  order: number;
}

/**
 * Dev-only preview fixture (5 fictional members) for inspecting the Team 15 layout
 * before real members are added via /team/manage.
 */
export const DEV_PREVIEW_TEAM_MEMBERS: TeamMemberItem[] = [
  {
    id: "dev-member-1",
    fullName: "Salma Bennani",
    role: "AI & Cybersecurity Lead",
    bio: "Designs prompt-hardened scam detection heuristics and redaction rules.",
    photoUrl: null,
    linkedin: "https://linkedin.com",
    github: "https://github.com",
    order: 1,
  },
  {
    id: "dev-member-2",
    fullName: "Youssef El Amrani",
    role: "Full-Stack Architect",
    bio: "Builds the Next.js App Router bank shell and Transaction Guard APIs.",
    photoUrl: null,
    linkedin: "https://linkedin.com",
    github: "https://github.com",
    order: 2,
  },
  {
    id: "dev-member-3",
    fullName: "Kenza Tazi",
    role: "Product & UX Designer",
    bio: "Crafts calm, accessible STOP → VERIFY → REPORT experiences in FR/EN/AR.",
    photoUrl: null,
    linkedin: "https://linkedin.com",
    github: null,
    order: 3,
  },
  {
    id: "dev-member-4",
    fullName: "Omar Idrissi",
    role: "Data & Prisma Engineer",
    bio: "Models virtual banking scenarios, reports, and Neon Postgres persistence.",
    photoUrl: null,
    linkedin: "https://linkedin.com",
    github: "https://github.com",
    order: 4,
  },
  {
    id: "dev-member-5",
    fullName: "Amina Chraibi",
    role: "Awareness & Academy Lead",
    bio: "Authors Moroccan anti-scam training scenarios and empathetic coaching copy.",
    photoUrl: null,
    linkedin: "https://linkedin.com",
    github: null,
    order: 5,
  },
];

const fetchCachedTeamMembers = unstable_cache(
  async (): Promise<TeamMemberItem[]> => {
    const rows = await prisma.teamMember.findMany({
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
    return rows;
  },
  ["team-members-list"],
  {
    tags: [TEAM_MEMBERS_CACHE_TAG],
    revalidate: 60,
  },
);

/**
 * Loads Team 15 members from Postgres ordered by `order` with Next.js cache tag
 * `team-members`. Returns `[]` gracefully if DATABASE_URL is missing or DB is unreachable.
 */
export async function getTeamMembers(): Promise<TeamMemberItem[]> {
  if (!isDatabaseConfigured()) {
    return [];
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      fetchCachedTeamMembers(),
      new Promise<TeamMemberItem[]>((_, reject) => {
        timer = setTimeout(() => reject(new Error("team_db_timeout")), 2000);
      }),
    ]);
  } catch (error) {
    console.error("[team] Failed to load TeamMember records from Prisma:", error);
    return [];
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }
}
