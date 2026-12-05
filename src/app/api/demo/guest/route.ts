import { NextResponse } from "next/server";
import { z } from "zod";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import {
  getClientIp,
  rateLimiter,
  rateLimitHeaders,
} from "@/lib/rate-limit";
import { setDemoUserSessionCookie } from "@/lib/session";

const GuestSessionSchema = z.object({
  persona: z.enum(["student", "retiree", "smb"]).default("student"),
  action: z.enum(["start", "reset"]).default("start"),
});

export async function POST(request: Request): Promise<NextResponse> {
  const ip = getClientIp(request.headers);
  const limit = await rateLimiter.check(`demo:guest:${ip}`, 30, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many demo session requests." },
      { status: 429, headers: rateLimitHeaders(limit) },
    );
  }

  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const parsed = GuestSessionSchema.safeParse(body);
  const persona = parsed.success ? parsed.data.persona : "student";
  const action = parsed.success ? parsed.data.action : "start";

  if (isDatabaseConfigured()) {
    try {
      const user =
        (await prisma.user.findFirst({
          where: { persona },
          select: { id: true, name: true, persona: true, profile: true },
        })) ??
        (await prisma.user.findFirst({
          orderBy: { createdAt: "asc" },
          select: { id: true, name: true, persona: true, profile: true },
        }));

      if (user) {
        await setDemoUserSessionCookie(user.id);
        return NextResponse.json(
          { ok: true, guest: true, action, user },
          { status: 200 },
        );
      }
    } catch (err) {
      console.warn("[api/demo/guest] Failed to query DB user, using offline guest:", err);
    }
  }

  await setDemoUserSessionCookie("guest-demo");
  return NextResponse.json(
    {
      ok: true,
      guest: true,
      action,
      offlineFallback: true,
      user: {
        id: "guest-demo",
        name: "Invité Démo",
        persona,
        profile: "STUDENT",
      },
    },
    { status: 200 },
  );
}
