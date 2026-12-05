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

export type UserProfileType = "SENIOR" | "STUDENT" | "ENTREPRENEUR";

export interface RecentAlertSummary {
  id: string;
  source: "LINK" | "CALL" | "SMS";
  title: string;
  riskLevel: "SAFE" | "SUSPICIOUS" | "DANGEROUS";
  riskScore: number;
  createdAt: string;
}

export interface BankUserContext {
  user: {
    id: string;
    name: string;
    email: string;
    persona: string;
    profile: UserProfileType;
    textScale: number;
    enrolledDeviceHash: string | null;
    locale: string;
    securityScore: number;
  };
  accounts: BankAccountView[];
  transactions: BankTransactionView[];
  beneficiaries: BankBeneficiaryView[];
  recentAlerts: RecentAlertSummary[];
  lastDeviceTrusted: boolean;
  stats: {
    quizCompletedCount: number;
    quizCorrectCount: number;
    reportsCount: number;
    analysesCount: number;
    linkChecksCount: number;
    callChecksCount: number;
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

const GUEST_FALLBACK_USER: BankUserContext["user"] = {
  id: "guest-demo",
  name: "Invité Démo (Offline)",
  email: "invite.demo@banque-demo.example",
  persona: "student",
  profile: "STUDENT",
  textScale: 1,
  enrolledDeviceHash: null,
  locale: "fr",
  securityScore: 78,
};

function buildGuestFallbackContext(): BankUserContext {
  return {
    user: GUEST_FALLBACK_USER,
    accounts: [
      {
        id: "guest-acc-1",
        type: "Compte Démo",
        iban: "MA6400000000100100000001",
        balance: 4280.5,
        currency: "MAD",
      },
    ],
    transactions: [],
    beneficiaries: [
      {
        id: "guest-ben-1",
        name: "Résidence Universitaire Al Irfane",
        iban: "MA6400000000900100000101",
        isNew: false,
      },
    ],
    recentAlerts: [],
    lastDeviceTrusted: true,
    stats: {
      quizCompletedCount: 0,
      quizCorrectCount: 0,
      reportsCount: 0,
      analysesCount: 0,
      linkChecksCount: 0,
      callChecksCount: 0,
    },
  };
}

export async function getBankSessionUser(): Promise<BankUserContext["user"] | null> {
  const userId = await getDemoUserSessionId();
  if (!userId) {
    return null;
  }

  if (!isDatabaseConfigured()) {
    return userId === "guest-demo" ? GUEST_FALLBACK_USER : null;
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        persona: true,
        profile: true,
        textScale: true,
        enrolledDeviceHash: true,
        locale: true,
        securityScore: true,
      },
    });
    if (!user && userId === "guest-demo") {
      return GUEST_FALLBACK_USER;
    }
    return user;
  } catch (err) {
    console.error("[bank] Failed to verify demo session user:", err);
    return userId === "guest-demo" ? GUEST_FALLBACK_USER : null;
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
    return userId === "guest-demo"
      ? { data: buildGuestFallbackContext(), dbError: false }
      : { data: null, dbError: true };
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
      return userId === "guest-demo"
        ? { data: buildGuestFallbackContext(), dbError: false }
        : { data: null, dbError: false };
    }

    const accountIds = user.accounts.map((a) => a.id);
    const accountTypeMap = new Map(user.accounts.map((a) => [a.id, a.type]));

    const [
      transactions,
      quizResults,
      reportsCount,
      analysesCount,
      linkChecks,
      callChecks,
      latestIdentity,
    ] = await Promise.all([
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
      prisma.linkCheck.findMany({
        where: { OR: [{ userId }, { userId: null }] },
        orderBy: { createdAt: "desc" },
        take: 4,
      }),
      prisma.callCheck.findMany({
        where: { OR: [{ userId }, { userId: null }] },
        orderBy: { createdAt: "desc" },
        take: 4,
      }),
      prisma.identityCheck.findFirst({
        where: { userId },
        orderBy: { createdAt: "desc" },
        select: { trusted: true },
      }),
    ]);

    const correctScenarioIds = new Set(
      quizResults.filter((q) => q.correct).map((q) => q.scenarioId),
    );
    const attemptedScenarioIds = new Set(quizResults.map((q) => q.scenarioId));

    const recentAlerts: RecentAlertSummary[] = [
      ...linkChecks.map((l) => ({
        id: l.id,
        source: "LINK" as const,
        title: l.normalizedDomain || l.rawInputRedacted.slice(0, 48),
        riskLevel: l.level,
        riskScore: l.score,
        createdAt: l.createdAt.toISOString(),
      })),
      ...callChecks.map((c) => ({
        id: c.id,
        source: "CALL" as const,
        title: c.scenarioId ?? c.redactedTranscript.slice(0, 48),
        riskLevel: c.level,
        riskScore: c.score,
        createdAt: c.createdAt.toISOString(),
      })),
    ]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 5);

    return {
      dbError: false,
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          persona: user.persona,
          profile: user.profile,
          textScale: user.textScale,
          enrolledDeviceHash: user.enrolledDeviceHash,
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
        recentAlerts,
        lastDeviceTrusted: latestIdentity?.trusted ?? Boolean(user.enrolledDeviceHash),
        stats: {
          quizCompletedCount: attemptedScenarioIds.size,
          quizCorrectCount: correctScenarioIds.size,
          reportsCount,
          analysesCount,
          linkChecksCount: linkChecks.length,
          callChecksCount: callChecks.length,
        },
      },
    };
  } catch (err) {
    console.error("[bank] Failed to load bank user context:", err);
    return { data: null, dbError: true };
  }
}

export interface StoredAnalysisSummary {
  id: string;
  channel: string;
  redactedInput: string;
  riskScore: number;
  riskLevel: "SAFE" | "SUSPICIOUS" | "DANGEROUS";
  scamType: string;
  resultJson: unknown;
  createdAt: string;
}

export interface StoredReportSummary {
  id: string;
  analysisId: string | null;
  note: string;
  status: "OPEN" | "REVIEWED" | "DISMISSED";
  createdAt: string;
  analysis: {
    id: string;
    channel: string;
    riskScore: number;
    riskLevel: "SAFE" | "SUSPICIOUS" | "DANGEROUS";
    scamType: string;
  } | null;
}

export async function getLatestUserAnalysis(
  userId: string,
  analysisId?: string,
): Promise<StoredAnalysisSummary | null> {
  if (!isDatabaseConfigured()) {
    return null;
  }

  try {
    const row = analysisId
      ? await prisma.scamAnalysis.findFirst({
          where: {
            id: analysisId,
            OR: [{ userId }, { userId: null }],
          },
        })
      : await prisma.scamAnalysis.findFirst({
          where: { userId },
          orderBy: { createdAt: "desc" },
        });

    if (!row) {
      return null;
    }

    return {
      id: row.id,
      channel: row.channel,
      redactedInput: row.redactedInput,
      riskScore: row.riskScore,
      riskLevel: row.riskLevel,
      scamType: row.scamType,
      resultJson: row.resultJson,
      createdAt: row.createdAt.toISOString(),
    };
  } catch (err) {
    console.error("[bank] Failed to fetch latest analysis:", err);
    return null;
  }
}

export async function getAcademyState(userId: string): Promise<{
  results: Array<{
    scenarioId: string;
    correct: boolean;
    createdAt: string;
  }>;
  dbError: boolean;
}> {
  if (!isDatabaseConfigured()) {
    return { results: [], dbError: true };
  }

  try {
    const rows = await prisma.quizResult.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: {
        scenarioId: true,
        correct: true,
        createdAt: true,
      },
    });
    return {
      dbError: false,
      results: rows.map((r) => ({
        scenarioId: r.scenarioId,
        correct: r.correct,
        createdAt: r.createdAt.toISOString(),
      })),
    };
  } catch (err) {
    console.error("[bank] Failed to load academy quiz results:", err);
    return { results: [], dbError: true };
  }
}

export async function getUserReportsData(userId: string): Promise<{
  analyses: StoredAnalysisSummary[];
  reports: StoredReportSummary[];
  dbError: boolean;
}> {
  if (!isDatabaseConfigured()) {
    return { analyses: [], reports: [], dbError: true };
  }

  try {
    const [analyses, reports] = await Promise.all([
      prisma.scamAnalysis.findMany({
        where: { OR: [{ userId }, { userId: null }] },
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      prisma.scamReport.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 100,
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
    ]);

    return {
      dbError: false,
      analyses: analyses.map((a) => ({
        id: a.id,
        channel: a.channel,
        redactedInput: a.redactedInput,
        riskScore: a.riskScore,
        riskLevel: a.riskLevel,
        scamType: a.scamType,
        resultJson: a.resultJson,
        createdAt: a.createdAt.toISOString(),
      })),
      reports: reports.map((r) => ({
        id: r.id,
        analysisId: r.analysisId,
        note: r.note,
        status: r.status,
        createdAt: r.createdAt.toISOString(),
        analysis: r.analysis,
      })),
    };
  } catch (err) {
    console.error("[bank] Failed to load reports data:", err);
    return { analyses: [], reports: [], dbError: true };
  }
}
