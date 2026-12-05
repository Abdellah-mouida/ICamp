import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { routing } from "@/i18n/routing";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { getClientIp, rateLimiter, rateLimitHeaders } from "@/lib/rate-limit";
import { isTeamAdminAuthenticated } from "@/lib/session";
import { TEAM_MEMBERS_CACHE_TAG } from "@/lib/team";
import { teamMemberUpdateSchema } from "@/lib/team-schemas";

function revalidateTeamCaches(): void {
  revalidateTag(TEAM_MEMBERS_CACHE_TAG, { expire: 0 });
  for (const locale of routing.locales) {
    revalidatePath(`/${locale}`);
    revalidatePath(`/${locale}/team/manage`);
  }
}

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(
  request: Request,
  context: RouteContext,
): Promise<NextResponse> {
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

  const { id } = await context.params;
  if (!id || id.length > 64) {
    return NextResponse.json({ error: "invalid_id" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = teamMemberUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "validation_failed", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const existing = await prisma.teamMember.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    const member = await prisma.teamMember.update({
      where: { id },
      data: {
        ...(parsed.data.fullName !== undefined && {
          fullName: parsed.data.fullName,
        }),
        ...(parsed.data.role !== undefined && { role: parsed.data.role }),
        ...(parsed.data.bio !== undefined && { bio: parsed.data.bio }),
        ...(parsed.data.linkedin !== undefined && {
          linkedin: parsed.data.linkedin,
        }),
        ...(parsed.data.github !== undefined && {
          github: parsed.data.github,
        }),
        ...(parsed.data.order !== undefined && { order: parsed.data.order }),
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
    return NextResponse.json({ member });
  } catch (error) {
    console.error("[api/team/[id]] PATCH failed:", error);
    return NextResponse.json({ error: "update_failed" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  context: RouteContext,
): Promise<NextResponse> {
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

  const { id } = await context.params;
  if (!id || id.length > 64) {
    return NextResponse.json({ error: "invalid_id" }, { status: 400 });
  }

  try {
    const existing = await prisma.teamMember.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    await prisma.teamMember.delete({ where: { id } });
    revalidateTeamCaches();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[api/team/[id]] DELETE failed:", error);
    return NextResponse.json({ error: "delete_failed" }, { status: 500 });
  }
}
