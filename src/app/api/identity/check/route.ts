import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import {
  getClientIp,
  rateLimiter,
  rateLimitHeaders,
} from "@/lib/rate-limit";
import { getDemoUserSessionId } from "@/lib/session";

const IdentityCheckSchema = z.object({
  method: z.enum(["FACE", "FINGERPRINT", "BOTH"]).default("BOTH"),
  deviceHash: z
    .string()
    .trim()
    .min(16)
    .max(128)
    .regex(/^[a-f0-9]+$/i, "Invalid device hash format."),
  simulateNewDevice: z.boolean().default(false),
  faceScanPassed: z.boolean().default(true),
  suspiciousBehaviorCount: z.number().int().min(0).max(10).default(0),
});

export async function POST(request: Request): Promise<NextResponse> {
  const ip = getClientIp(request.headers);
  const limit = await rateLimiter.check(`identity:check:${ip}`, 30, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many verification checks. Please wait." },
      { status: 429, headers: rateLimitHeaders(limit) },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = IdentityCheckSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid identity payload." },
      { status: 400 },
    );
  }

  const {
    method,
    deviceHash,
    simulateNewDevice,
    faceScanPassed,
    suspiciousBehaviorCount,
  } = parsed.data;

  const userId = await getDemoUserSessionId();
  let enrolledDeviceHash: string | null = null;

  if (isDatabaseConfigured() && userId) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { enrolledDeviceHash: true, securityScore: true },
      });
      enrolledDeviceHash = user?.enrolledDeviceHash ?? null;

      // Enroll first trusted device automatically when user has none yet
      if (!enrolledDeviceHash && !simulateNewDevice && faceScanPassed) {
        enrolledDeviceHash = deviceHash;
        await prisma.user.update({
          where: { id: userId },
          data: { enrolledDeviceHash: deviceHash },
        });
      }
    } catch (err) {
      console.warn("[api/identity/check] Failed reading enrolled hash:", err);
    }
  }

  const matchedEnrolled =
    !simulateNewDevice &&
    (enrolledDeviceHash === null || enrolledDeviceHash === deviceHash);

  let outcome: "VERIFIED" | "CHALLENGE" | "BLOCKED" = "VERIFIED";
  if (!faceScanPassed) {
    outcome = "BLOCKED";
  } else if (simulateNewDevice || !matchedEnrolled || suspiciousBehaviorCount >= 3) {
    outcome = "CHALLENGE";
  }

  const trusted = outcome === "VERIFIED";
  let securityScore: number | undefined;

  if (isDatabaseConfigured() && userId) {
    try {
      const updated = await prisma.$transaction(async (tx) => {
        await tx.identityCheck.create({
          data: {
            userId,
            method,
            outcome,
            deviceHash,
            trusted,
          },
        });

        if (trusted) {
          const user = await tx.user.findUnique({
            where: { id: userId },
            select: { securityScore: true },
          });
          if (user) {
            const nextScore = Math.min(100, user.securityScore + 2);
            await tx.user.update({
              where: { id: userId },
              data: { securityScore: nextScore },
            });
            return nextScore;
          }
        }
        return undefined;
      });
      securityScore = updated;
      revalidatePath("/[locale]/dashboard", "page");
      revalidatePath("/[locale]/coach", "page");
    } catch (err) {
      console.warn("[api/identity/check] Failed to persist IdentityCheck:", err);
    }
  }

  return NextResponse.json(
    {
      ok: true,
      method,
      outcome,
      trusted,
      matchedEnrolled,
      deviceHash,
      securityScore,
    },
    { status: 200 },
  );
}
