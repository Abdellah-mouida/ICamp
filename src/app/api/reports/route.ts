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

const CreateReportSchema = z.object({
  analysisId: z.string().trim().min(1).max(64).optional(),
  note: z.string().trim().min(5).max(2000),
});

export async function GET(request: Request): Promise<NextResponse> {
  const userId = await getDemoUserSessionId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ reports: [], analyses: [] }, { status: 200 });
  }

  const url = new URL(request.url);
  const riskLevel = url.searchParams.get("riskLevel");
  const channel = url.searchParams.get("channel");

  try {
    const [reports, analyses] = await Promise.all([
      prisma.scamReport.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 50,
        include: {
          analysis: {
            select: {
              id: true,
              channel: true,
              riskScore: true,
              riskLevel: true,
              scamType: true,
            },
          },
        },
      }),
      prisma.scamAnalysis.findMany({
        where: {
          OR: [{ userId }, { userId: null }],
          ...(riskLevel === "SAFE" ||
          riskLevel === "SUSPICIOUS" ||
          riskLevel === "DANGEROUS"
            ? { riskLevel }
            : {}),
          ...(channel === "SMS" ||
          channel === "EMAIL" ||
          channel === "URL" ||
          channel === "CALL" ||
          channel === "WHATSAPP"
            ? { channel }
            : {}),
        },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
    ]);

    return NextResponse.json({ reports, analyses }, { status: 200 });
  } catch (err) {
    console.error("[api/reports] GET failed:", err);
    return NextResponse.json(
      { error: "Could not load reports." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  const ip = getClientIp(request.headers);
  const limit = await rateLimiter.check(`bank:reports:${ip}`, 20, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many reports submitted. Please wait." },
      { status: 429, headers: rateLimitHeaders(limit) },
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database not configured." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = CreateReportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid report payload." },
      { status: 400 },
    );
  }

  const userId = await getDemoUserSessionId();

  try {
    const created = await prisma.$transaction(async (tx) => {
      let linkedAnalysisId: string | undefined;
      if (parsed.data.analysisId) {
        const analysis = await tx.scamAnalysis.findUnique({
          where: { id: parsed.data.analysisId },
          select: { id: true },
        });
        if (analysis) {
          linkedAnalysisId = analysis.id;
        }
      }

      const report = await tx.scamReport.create({
        data: {
          userId: userId ?? undefined,
          analysisId: linkedAnalysisId,
          note: parsed.data.note,
          status: "OPEN",
        },
      });

      let updatedScore: number | undefined;
      if (userId) {
        const user = await tx.user.findUnique({
          where: { id: userId },
          select: { securityScore: true },
        });
        if (user) {
          updatedScore = Math.min(100, user.securityScore + 4);
          await tx.user.update({
            where: { id: userId },
            data: { securityScore: updatedScore },
          });
        }
      }

      return { report, securityScore: updatedScore };
    });

    revalidatePath("/[locale]/dashboard", "page");
    revalidatePath("/[locale]/reports", "page");

    return NextResponse.json({ ok: true, ...created }, { status: 201 });
  } catch (err) {
    console.error("[api/reports] POST failed:", err);
    return NextResponse.json(
      { error: "Could not save scam report." },
      { status: 500 },
    );
  }
}
