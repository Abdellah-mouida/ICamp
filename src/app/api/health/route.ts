import { NextResponse } from "next/server";
import { getAiHealthStats } from "@/lib/ai/client";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

async function checkDatabaseReachable(): Promise<{
  configured: boolean;
  reachable: boolean;
  latencyMs?: number;
}> {
  if (!isDatabaseConfigured()) {
    return { configured: false, reachable: false };
  }

  const startedAt = Date.now();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      prisma.$queryRaw`SELECT 1`,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("db_timeout")), 3000);
      }),
    ]);
    return {
      configured: true,
      reachable: true,
      latencyMs: Date.now() - startedAt,
    };
  } catch {
    return {
      configured: true,
      reachable: false,
    };
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }
}

export async function GET(): Promise<NextResponse> {
  const [db, ai] = await Promise.all([
    checkDatabaseReachable(),
    Promise.resolve(getAiHealthStats()),
  ]);

  const sessionSecretConfigured = Boolean(
    process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 32,
  );
  const teamAdminConfigured = Boolean(
    process.env.TEAM_ADMIN_CODE && process.env.TEAM_ADMIN_CODE.trim().length > 0,
  );

  const ok = db.reachable && ai.configuredKeys > 0 && sessionSecretConfigured;
  const httpStatus = db.configured && !db.reachable ? 503 : 200;

  return NextResponse.json(
    {
      ok,
      status: db.reachable ? "healthy" : "degraded",
      timestamp: new Date().toISOString(),
      db,
      ai: {
        configuredKeys: ai.configuredKeys,
        availableNow: ai.availableNow,
        model: process.env.AI_MODEL || "gemini-3.5-flash",
      },
      config: {
        sessionSecretConfigured,
        teamAdminConfigured,
      },
    },
    { status: httpStatus },
  );
}
