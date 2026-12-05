import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { routing } from "@/i18n/routing";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { getClientIp, rateLimiter, rateLimitHeaders } from "@/lib/rate-limit";
import { isTeamAdminAuthenticated } from "@/lib/session";
import { TEAM_MEMBERS_CACHE_TAG } from "@/lib/team";
import {
  teamMemberCreateSchema,
  teamReorderSchema,
} from "@/lib/team-schemas";

function revalidateTeamCaches(): void {
  revalidateTag(TEAM_MEMBERS_CACHE_TAG, { expire: 0 });
  for (const locale of routing.locales) {
    revalidatePath(`/${locale}`);
    revalidatePath(`/${locale}/team/manage`);
  }
}

export async function GET(): Promise<NextResponse> {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ members: [] });
  }

  try {
    const members = await prisma.teamMember.findMany({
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
    return NextResponse.json({ members });
  } catch (error) {
    console.error("[api/team] GET failed:", error);
    return NextResponse.json(
      { error: "database_unavailable" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  const ip = getClientIp(request.headers);
  const limit = await rateLimiter.check(`team-write:${ip}`, 30, 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "rate_limited" },
      { status: 429, headers: rateLimitHeaders(limit) },
    );
  }

  const authorized = await isTeamAdminAuthenticated();
  if (!authorized) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "database_unavailable" },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = teamMemberCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "validation_failed", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    let nextOrder = parsed.data.order;
    if (nextOrder === undefined) {
      const maxRow = await prisma.teamMember.aggregate({
        _max: { order: true },
      });
      nextOrder = (maxRow._max.order ?? -1) + 1;
    }

    const member = await prisma.teamMember.create({
      data: {
        fullName: parsed.data.fullName,
        role: parsed.data.role,
        bio: parsed.data.bio,
        photoUrl: null,
        linkedin: parsed.data.linkedin,
        github: parsed.data.github,
        order: nextOrder,
      },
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

    revalidateTeamCaches();
    return NextResponse.json({ member }, { status: 201 });
  } catch (error) {
    console.error("[api/team] POST failed:", error);
    return NextResponse.json(
      { error: "create_failed" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request): Promise<NextResponse> {
  const ip = getClientIp(request.headers);
  const limit = await rateLimiter.check(`team-write:${ip}`, 30, 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "rate_limited" },
      { status: 429, headers: rateLimitHeaders(limit) },
    );
  }

  const authorized = await isTeamAdminAuthenticated();
  if (!authorized) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "database_unavailable" },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = teamReorderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "validation_failed", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    await prisma.$transaction(
      parsed.data.orderedIds.map((id, index) =>
        prisma.teamMember.update({
          where: { id },
          data: { order: index },
        }),
      ),
    );

    revalidateTeamCaches();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[api/team] PATCH reorder failed:", error);
    return NextResponse.json(
      { error: "reorder_failed" },
      { status: 500 },
    );
  }
}
