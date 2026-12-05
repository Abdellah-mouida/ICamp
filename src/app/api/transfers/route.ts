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

const TransferRequestSchema = z.object({
  accountId: z.string().trim().min(1).max(64),
  beneficiaryId: z.string().trim().min(1).max(64).optional(),
  newBeneficiary: z
    .object({
      name: z.string().trim().min(2).max(120),
      iban: z.string().trim().min(8).max(40),
    })
    .optional(),
  amount: z.number().positive().max(1_000_000),
  note: z.string().trim().max(240).optional(),
  guardCheckId: z.string().trim().min(1).max(64).optional(),
  pauseCheckId: z.string().trim().min(1).max(64).optional(),
  decisionAfterMs: z.number().int().min(0).max(3_600_000).optional(),
  decision: z.enum(["PROCEEDED", "CANCELLED", "VERIFIED_FIRST", "REPORTED"]),
});

export async function POST(request: Request): Promise<NextResponse> {
  const ip = getClientIp(request.headers);
  const limit = await rateLimiter.check(`bank:transfer:${ip}`, 30, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many transfer requests. Please wait." },
      { status: 429, headers: rateLimitHeaders(limit) },
    );
  }

  const userId = await getDemoUserSessionId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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

  const parsed = TransferRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid transfer payload." },
      { status: 400 },
    );
  }

  const data = parsed.data;

  if (!data.beneficiaryId && !data.newBeneficiary) {
    return NextResponse.json(
      { error: "Beneficiary is required." },
      { status: 400 },
    );
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      let pauseLevel: "SAFE" | "SUSPICIOUS" | "DANGEROUS" = "SAFE";
      const checkId = data.pauseCheckId ?? data.guardCheckId;

      if (checkId) {
        const existingCheck = await tx.pauseCheck.findFirst({
          where: { id: checkId, userId },
          select: { id: true, level: true },
        });
        if (existingCheck) {
          pauseLevel = existingCheck.level;
          await tx.pauseCheck.update({
            where: { id: existingCheck.id },
            data: {
              userDecision: data.decision,
              ...(typeof data.decisionAfterMs === "number"
                ? { decisionAfterMs: data.decisionAfterMs }
                : {}),
            },
          });
        }
      }

      if (data.decision !== "PROCEEDED") {
        // Reward safe verification/cancellation reflex gently if pause flagged risk
        if (pauseLevel === "DANGEROUS" || pauseLevel === "SUSPICIOUS") {
          const user = await tx.user.findUnique({
            where: { id: userId },
            select: { securityScore: true },
          });
          if (user) {
            await tx.user.update({
              where: { id: userId },
              data: {
                securityScore: Math.min(100, user.securityScore + 2),
              },
            });
          }
        }
        return {
          executed: false as const,
          decision: data.decision,
          transactionId: null,
          newBalance: null,
        };
      }

      const account = await tx.account.findFirst({
        where: { id: data.accountId, userId },
      });
      if (!account) {
        throw new Error("ACCOUNT_NOT_FOUND");
      }

      const currentBalance = Number(account.balance.toString());
      if (currentBalance < data.amount) {
        throw new Error("INSUFFICIENT_FUNDS");
      }

      let beneficiaryName = data.newBeneficiary?.name ?? "";
      if (data.beneficiaryId) {
        const existingBeneficiary = await tx.beneficiary.findFirst({
          where: { id: data.beneficiaryId, userId },
        });
        if (!existingBeneficiary) {
          throw new Error("BENEFICIARY_NOT_FOUND");
        }
        beneficiaryName = existingBeneficiary.name;
      } else if (data.newBeneficiary) {
        const createdBeneficiary = await tx.beneficiary.create({
          data: {
            userId,
            name: data.newBeneficiary.name,
            iban: data.newBeneficiary.iban,
            isNew: true,
          },
        });
        beneficiaryName = createdBeneficiary.name;
      }

      const updatedAccount = await tx.account.update({
        where: { id: account.id },
        data: {
          balance: {
            decrement: data.amount,
          },
        },
      });

      const status = pauseLevel === "DANGEROUS" ? "FLAGGED" : "COMPLETED";
      const label = data.note
        ? `Virement — ${beneficiaryName} (${data.note.slice(0, 60)})`
        : `Virement — ${beneficiaryName}`;

      const createdTx = await tx.transaction.create({
        data: {
          accountId: account.id,
          label,
          amount: -Math.abs(data.amount),
          category: "transfer",
          status,
        },
      });

      return {
        executed: true as const,
        decision: data.decision,
        transactionId: createdTx.id,
        status,
        newBalance: Number(updatedAccount.balance.toString()),
      };
    });

    revalidatePath("/[locale]/bank", "page");
    revalidatePath("/[locale]/keno-pause", "page");
    revalidatePath("/[locale]/transfer", "page");

    return NextResponse.json({ ok: true, ...result }, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Transfer failed";
    if (message === "INSUFFICIENT_FUNDS") {
      return NextResponse.json(
        { error: "Insufficient demo account balance." },
        { status: 400 },
      );
    }
    if (
      message === "ACCOUNT_NOT_FOUND" ||
      message === "BENEFICIARY_NOT_FOUND"
    ) {
      return NextResponse.json(
        { error: "Selected demo account or beneficiary was not found." },
        { status: 404 },
      );
    }
    console.error("[api/transfers] Failed to process transfer:", err);
    return NextResponse.json(
      { error: "Could not complete demo transfer." },
      { status: 500 },
    );
  }
}
