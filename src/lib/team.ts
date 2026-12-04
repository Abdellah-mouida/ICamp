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

/**
 * Phase 2 stub: returns an empty array until Phase 3 connects this to Prisma.
 * Never returns DEV_PREVIEW_TEAM_MEMBERS in production.
 */
export async function getTeamMembers(): Promise<TeamMemberItem[]> {
  return [];
}
