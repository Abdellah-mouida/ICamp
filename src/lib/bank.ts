import "server-only";
import { redirect } from "next/navigation";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { getDemoUserSessionId } from "@/lib/session";

export interface DemoPersonaSummary {
  id: string;
  name: string;
  email: string;
  persona: string;
  locale: string;
  securityScore: number;
  totalBalance: number;
  accountCount: number;
}

export interface BankAccountView {
  id: string;
  type: string;
  iban: string;
  balance: number;
  currency: string;
}

export interface BankTransactionView {
  id: string;
  accountId: string;
  accountType: string;
  label: string;
  amount: number;
  category: string;
  status: string;
  createdAt: string;
}

export interface BankBeneficiaryView {
  id: string;
  name: string;
  iban: string;
  isNew: boolean;
}

export interface BankUserContext {
  user: {
    id: string;
    name: string;
    email: string;
    persona: string;
    locale: string;
    securityScore: number;
  };
  accounts: BankAccountView[];
  transactions: BankTransactionView[];
  beneficiaries: BankBeneficiaryView[];
  stats: {
    quizCompletedCount: number;
    quizCorrectCount: number;
    reportsCount: number;
    analysesCount: number;
  };
}

export async function getDemoPersonas(): Promise<{
  personas: DemoPersonaSummary[];
  dbError: boolean;
}> {
  if (!isDatabaseConfigured()) {
    return { personas: [], dbError: true };
  }

  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "asc" },
      include: {
        accounts: {
          select: { balance: true },
        },
      },
    });

    return {
      dbError: false,
      personas: users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        persona: u.persona,
        locale: u.locale,
        securityScore: u.securityScore,
        accountCount: u.accounts.length,
        totalBalance: u.accounts.reduce(
          (acc, a) => acc + Number(a.balance.toString()),
          0,
        ),
      })),
    };
  } catch (err) {
    console.error("[bank] Failed to load demo personas:", err);
    return { personas: [], dbError: true };
  }
}

export async function getBankSessionUser(): Promise<BankUserContext["user"] | null> {
  if (!isDatabaseConfigured()) {
    return null;
  }

  const userId = await getDemoUserSessionId();
  if (!userId) {
    return null;
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        persona: true,
        locale: true,
        securityScore: true,
      },
    });
    return user;
  } catch (err) {
    console.error("[bank] Failed to verify demo session user:", err);
    return null;
  }
}

export async function requireBankUser(
  locale: string,
): Promise<BankUserContext["user"]> {
  const user = await getBankSessionUser();
  if (!user) {
    redirect(`/${locale}/login`);
  }
  return user;
}

export async function getBankUserContext(
  userId: string,
): Promise<{ data: BankUserContext | null; dbError: boolean }> {
  if (!isDatabaseConfigured()) {
    return { data: null, dbError: true };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        accounts: {
          orderBy: { id: "asc" },
        },
        beneficiaries: {
          orderBy: [{ isNew: "desc" }, { createdAt: "desc" }],
        },
      },
    });

    if (!user) {
      return { data: null, dbError: false };
    }

    const accountIds = user.accounts.map((a) => a.id);
    const accountTypeMap = new Map(user.accounts.map((a) => [a.id, a.type]));

    const [transactions, quizResults, reportsCount, analysesCount] =
      await Promise.all([
        accountIds.length > 0
          ? prisma.transaction.findMany({
              where: { accountId: { in: accountIds } },
              orderBy: { createdAt: "desc" },
              take: 30,
            })
          : Promise.resolve([]),
        prisma.quizResult.findMany({
          where: { userId },
          select: { scenarioId: true, correct: true },
        }),
        prisma.scamReport.count({ where: { userId } }),
        prisma.scamAnalysis.count({ where: { userId } }),
      ]);

    const correctScenarioIds = new Set(
      quizResults.filter((q) => q.correct).map((q) => q.scenarioId),
    );
    const attemptedScenarioIds = new Set(quizResults.map((q) => q.scenarioId));

    return {
      dbError: false,
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          persona: user.persona,
          locale: user.locale,
          securityScore: user.securityScore,
        },
        accounts: user.accounts.map((a) => ({
          id: a.id,
          type: a.type,
          iban: a.iban,
          balance: Number(a.balance.toString()),
          currency: a.currency,
        })),
        transactions: transactions.map((tx) => ({
          id: tx.id,
          accountId: tx.accountId,
          accountType: accountTypeMap.get(tx.accountId) ?? "",
          label: tx.label,
          amount: Number(tx.amount.toString()),
          category: tx.category,
          status: tx.status,
          createdAt: tx.createdAt.toISOString(),
        })),
        beneficiaries: user.beneficiaries.map((b) => ({
          id: b.id,
          name: b.name,
          iban: b.iban,
          isNew: b.isNew,
        })),
        stats: {
          quizCompletedCount: attemptedScenarioIds.size,
          quizCorrectCount: correctScenarioIds.size,
          reportsCount,
          analysesCount,
        },
      },
    };
  } catch (err) {
    console.error("[bank] Failed to load bank user context:", err);
    return { data: null, dbError: true };
  }
}
