import "dotenv/config";
import { createHash } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error(
    "Missing DATABASE_URL or DIRECT_URL in environment before running seed.",
  );
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

function hashDemoDevice(seedLabel: string): string {
  return createHash("sha256").update(seedLabel).digest("hex");
}

interface SeedPersona {
  name: string;
  email: string;
  persona: "student" | "retiree" | "smb";
  profile: "STUDENT" | "SENIOR" | "ENTREPRENEUR";
  textScale: number;
  enrolledDeviceHash: string;
  locale: "fr" | "en" | "ar";
  securityScore: number;
  accounts: {
    type: string;
    iban: string;
    balance: string;
    currency: string;
  }[];
  beneficiaries: {
    name: string;
    iban: string;
    isNew: boolean;
  }[];
  transactions: {
    label: string;
    amount: string;
    category: string;
    daysAgo: number;
  }[];
}

const PERSONAS: SeedPersona[] = [
  {
    name: "Nadia El Fassi (Démo)",
    email: "nadia.demo@banque-demo.example",
    persona: "student",
    profile: "STUDENT",
    textScale: 1.0,
    enrolledDeviceHash: hashDemoDevice("keno:device:student:nadia"),
    locale: "fr",
    securityScore: 78,
    accounts: [
      {
        type: "Compte Campus (Démo)",
        iban: "MA6400000000100100000001",
        balance: "4280.50",
        currency: "MAD",
      },
      {
        type: "Épargne Études (Démo)",
        iban: "MA6400000000100100000002",
        balance: "9500.00",
        currency: "MAD",
      },
    ],
    beneficiaries: [
      {
        name: "Résidence Universitaire Al Irfane",
        iban: "MA6400000000900100000101",
        isNew: false,
      },
      {
        name: "Yassine El Fassi (Frère)",
        iban: "MA6400000000900100000102",
        isNew: false,
      },
      {
        name: "Vendeur Annonce Occasion #48",
        iban: "MA6400000000900100000103",
        isNew: true,
      },
    ],
    transactions: [
      { label: "Bourse universitaire mensuelle", amount: "2200.00", category: "income", daysAgo: 1 },
      { label: "Cafétéria Campus Rabat", amount: "-34.00", category: "food", daysAgo: 2 },
      { label: "Abonnement Tramway Rabat-Salé", amount: "-150.00", category: "transport", daysAgo: 3 },
      { label: "Librairie Al Maarifa", amount: "-215.00", category: "education", daysAgo: 4 },
      { label: "Recharge mobile étudiant", amount: "-50.00", category: "telecom", daysAgo: 5 },
      { label: "Supermarché Marjane Market", amount: "-186.40", category: "groceries", daysAgo: 7 },
      { label: "Virement Résidence Al Irfane", amount: "-1200.00", category: "housing", daysAgo: 8 },
      { label: "Café Scientifique", amount: "-28.00", category: "food", daysAgo: 9 },
      { label: "Impression mémoire & reliure", amount: "-75.00", category: "education", daysAgo: 10 },
      { label: "Pharmacie Agdal", amount: "-92.00", category: "health", daysAgo: 12 },
      { label: "Virement reçu — Yassine El Fassi", amount: "600.00", category: "transfer", daysAgo: 13 },
      { label: "Boulangerie Paul Rabat", amount: "-45.00", category: "food", daysAgo: 14 },
      { label: "Train ONCF Rabat → Casablanca", amount: "-90.00", category: "transport", daysAgo: 15 },
      { label: "Plateforme cours en ligne", amount: "-129.00", category: "education", daysAgo: 17 },
      { label: "Épicerie quartier", amount: "-64.50", category: "groceries", daysAgo: 18 },
      { label: "Cinéma Renaissance", amount: "-60.00", category: "leisure", daysAgo: 20 },
      { label: "Frais bancaires Campus (0 MAD)", amount: "0.00", category: "bank", daysAgo: 21 },
      { label: "Achat fournitures informatiques", amount: "-310.00", category: "tech", daysAgo: 23 },
      { label: "Dépôt espèces guichet", amount: "800.00", category: "income", daysAgo: 25 },
      { label: "Livraison repas étudiant", amount: "-78.00", category: "food", daysAgo: 26 },
      { label: "Facture Fibre partagée colocation", amount: "-125.00", category: "utilities", daysAgo: 28 },
      { label: "Librairie papeterie", amount: "-48.00", category: "education", daysAgo: 30 },
    ],
  },
  {
    name: "Hassan Berrada (Démo)",
    email: "hassan.demo@banque-demo.example",
    persona: "retiree",
    profile: "SENIOR",
    textScale: 1.2,
    enrolledDeviceHash: hashDemoDevice("keno:device:senior:hassan"),
    locale: "fr",
    securityScore: 64,
    accounts: [
      {
        type: "Compte Retraite Sérénité (Démo)",
        iban: "MA6400000000200200000001",
        balance: "24650.00",
        currency: "MAD",
      },
      {
        type: "Réserve Santé & Famille (Démo)",
        iban: "MA6400000000200200000002",
        balance: "48200.00",
        currency: "MAD",
      },
    ],
    beneficiaries: [
      {
        name: "Salma Berrada (Fille)",
        iban: "MA6400000000900200000201",
        isNew: false,
      },
      {
        name: "Cabinet Médical Atlas",
        iban: "MA6400000000900200000202",
        isNew: false,
      },
      {
        name: "Support Livraison Express (Nouveau)",
        iban: "MA6400000000900200000203",
        isNew: true,
      },
    ],
    transactions: [
      { label: "Pension de retraite mensuelle", amount: "8400.00", category: "income", daysAgo: 1 },
      { label: "Pharmacie Centrale Fès", amount: "-340.00", category: "health", daysAgo: 2 },
      { label: "Facture eau & électricité", amount: "-485.00", category: "utilities", daysAgo: 3 },
      { label: "Supermarché Carrefour Market", amount: "-520.00", category: "groceries", daysAgo: 4 },
      { label: "Cabinet Médical Atlas", amount: "-400.00", category: "health", daysAgo: 6 },
      { label: "Boulangerie & pâtisserie", amount: "-65.00", category: "food", daysAgo: 7 },
      { label: "Abonnement téléphone fixe & internet", amount: "-299.00", category: "telecom", daysAgo: 8 },
      { label: "Cadeau petit-fils", amount: "-500.00", category: "family", daysAgo: 10 },
      { label: "Marché municipal fruits & légumes", amount: "-210.00", category: "groceries", daysAgo: 11 },
      { label: "Station-service Afriquia", amount: "-350.00", category: "transport", daysAgo: 12 },
      { label: "Virement Salma Berrada", amount: "-1500.00", category: "transfer", daysAgo: 14 },
      { label: "Assurance habitation annuelle", amount: "-890.00", category: "insurance", daysAgo: 15 },
      { label: "Remboursement mutuelle santé", amount: "380.00", category: "health", daysAgo: 16 },
      { label: "Opticien Ville Nouvelle", amount: "-1150.00", category: "health", daysAgo: 18 },
      { label: "Restaurant familial", amount: "-320.00", category: "food", daysAgo: 19 },
      { label: "Librairie presse", amount: "-45.00", category: "leisure", daysAgo: 21 },
      { label: "Syndic résidence mensuel", amount: "-250.00", category: "housing", daysAgo: 22 },
      { label: "Épicerie traditionnelle", amount: "-145.00", category: "groceries", daysAgo: 24 },
      { label: "Retrait GAB Agence Fès", amount: "-1000.00", category: "cash", daysAgo: 25 },
      { label: "Frais de tenue de compte", amount: "-25.00", category: "bank", daysAgo: 27 },
      { label: "Don association locale", amount: "-200.00", category: "charity", daysAgo: 28 },
      { label: "Billet train visite familiale", amount: "-220.00", category: "transport", daysAgo: 30 },
    ],
  },
  {
    name: "Karim Mansouri (Démo)",
    email: "karim.demo@banque-demo.example",
    persona: "smb",
    profile: "ENTREPRENEUR",
    textScale: 1.0,
    enrolledDeviceHash: hashDemoDevice("keno:device:entrepreneur:karim"),
    locale: "fr",
    securityScore: 85,
    accounts: [
      {
        type: "Compte Pro Atelier (Démo)",
        iban: "MA6400000000300300000001",
        balance: "84320.75",
        currency: "MAD",
      },
      {
        type: "Provision TVA & Impôts (Démo)",
        iban: "MA6400000000300300000002",
        balance: "32100.00",
        currency: "MAD",
      },
    ],
    beneficiaries: [
      {
        name: "Fournisseur Textile Souss SARL",
        iban: "MA6400000000900300000301",
        isNew: false,
      },
      {
        name: "Cabinet Comptable Dar El Beida",
        iban: "MA6400000000900300000302",
        isNew: false,
      },
      {
        name: "Transporteur Atlas Fret",
        iban: "MA6400000000900300000303",
        isNew: false,
      },
      {
        name: "Prestataire Urgent RIB Modifié",
        iban: "MA6400000000900300000304",
        isNew: true,
      },
    ],
    transactions: [
      { label: "Règlement facture client #2026-104", amount: "18500.00", category: "revenue", daysAgo: 1 },
      { label: "Fournisseur Textile Souss SARL", amount: "-6400.00", category: "suppliers", daysAgo: 2 },
      { label: "Cabinet Comptable Dar El Beida", amount: "-2200.00", category: "services", daysAgo: 3 },
      { label: "Transporteur Atlas Fret", amount: "-1450.00", category: "logistics", daysAgo: 4 },
      { label: "Facture électricité atelier", amount: "-1180.00", category: "utilities", daysAgo: 5 },
      { label: "Encaissement TPE boutique", amount: "4320.00", category: "revenue", daysAgo: 6 },
      { label: "Loyer local commercial", amount: "-5500.00", category: "housing", daysAgo: 8 },
      { label: "Emballages & cartons pro", amount: "-680.00", category: "suppliers", daysAgo: 9 },
      { label: "Abonnement fibre entreprise", amount: "-499.00", category: "telecom", daysAgo: 10 },
      { label: "Règlement facture client #2026-099", amount: "12400.00", category: "revenue", daysAgo: 12 },
      { label: "Carburant flotte livraison", amount: "-920.00", category: "transport", daysAgo: 13 },
      { label: "Cotisations sociales trimestrielles", amount: "-3450.00", category: "taxes", daysAgo: 15 },
      { label: "Maintenance machines atelier", amount: "-1100.00", category: "maintenance", daysAgo: 16 },
      { label: "Encaissement virement B2B", amount: "9800.00", category: "revenue", daysAgo: 17 },
      { label: "Fournitures bureau & toner", amount: "-390.00", category: "office", daysAgo: 19 },
      { label: "Assurance multirisque pro", amount: "-1650.00", category: "insurance", daysAgo: 20 },
      { label: "Campagne publicitaire locale", amount: "-850.00", category: "marketing", daysAgo: 22 },
      { label: "Achat outillage spécialisé", amount: "-2150.00", category: "equipment", daysAgo: 23 },
      { label: "Règlement client #2026-091", amount: "7600.00", category: "revenue", daysAgo: 25 },
      { label: "Frais bancaires pack Pro", amount: "-95.00", category: "bank", daysAgo: 26 },
      { label: "Nettoyage locaux mensuel", amount: "-600.00", category: "services", daysAgo: 28 },
      { label: "Restauration réunion client", amount: "-410.00", category: "food", daysAgo: 29 },
    ],
  },
];

async function main() {
  console.log("Seeding Keno · Banque Démo fictional personas...");

  // Clean up any legacy @wafashield.ma demo records from pre-pivot seeds
  await prisma.user.deleteMany({
    where: {
      email: {
        endsWith: "@wafashield.ma",
      },
    },
  });

  for (const p of PERSONAS) {
    const user = await prisma.user.upsert({
      where: { email: p.email },
      update: {
        name: p.name,
        persona: p.persona,
        profile: p.profile,
        textScale: p.textScale,
        enrolledDeviceHash: p.enrolledDeviceHash,
        locale: p.locale,
        securityScore: p.securityScore,
      },
      create: {
        name: p.name,
        email: p.email,
        persona: p.persona,
        profile: p.profile,
        textScale: p.textScale,
        enrolledDeviceHash: p.enrolledDeviceHash,
        locale: p.locale,
        securityScore: p.securityScore,
      },
    });

    await prisma.beneficiary.deleteMany({ where: { userId: user.id } });
    await prisma.account.deleteMany({ where: { userId: user.id } });
    await prisma.linkCheck.deleteMany({ where: { userId: user.id } });
    await prisma.callCheck.deleteMany({ where: { userId: user.id } });
    await prisma.pauseCheck.deleteMany({ where: { userId: user.id } });
    await prisma.identityCheck.deleteMany({ where: { userId: user.id } });

    const createdAccounts = [];
    for (const acc of p.accounts) {
      const created = await prisma.account.create({
        data: {
          userId: user.id,
          type: acc.type,
          iban: acc.iban,
          balance: acc.balance,
          currency: acc.currency,
        },
      });
      createdAccounts.push(created);
    }

    const primaryAccount = createdAccounts[0];
    if (primaryAccount) {
      const now = Date.now();
      await prisma.transaction.createMany({
        data: p.transactions.map((tx) => ({
          accountId: primaryAccount.id,
          label: tx.label,
          amount: tx.amount,
          category: tx.category,
          status: "COMPLETED",
          createdAt: new Date(now - tx.daysAgo * 24 * 60 * 60 * 1000),
        })),
      });
    }

    await prisma.beneficiary.createMany({
      data: p.beneficiaries.map((b) => ({
        userId: user.id,
        name: b.name,
        iban: b.iban,
        isNew: b.isNew,
      })),
    });

    await prisma.linkCheck.create({
      data: {
        userId: user.id,
        inputType: "link",
        rawInputRedacted: "https://banque-dem0-securite.xyz/debloquer",
        normalizedDomain: "banque-dem0-securite.xyz",
        score: 88,
        level: "DANGEROUS",
        signals: ["lookalike_brand", "suspicious_tld", "urgency_keywords"],
      },
    });

    await prisma.callCheck.create({
      data: {
        userId: user.id,
        scenarioId: "call-otp-fraud-dept",
        redactedTranscript:
          "Faux conseiller demandant un code OTP [REDACTED_OTP] sous prétexte d'annuler un virement.",
        score: 92,
        level: "DANGEROUS",
        userAction: "HUNG_UP",
      },
    });

    await prisma.identityCheck.create({
      data: {
        userId: user.id,
        method: "BOTH",
        outcome: "VERIFIED",
        deviceHash: p.enrolledDeviceHash,
        trusted: true,
      },
    });

    await prisma.pauseCheck.create({
      data: {
        userId: user.id,
        amount: "4500.00",
        context: {
          someoneCalledMe: true,
          toldToHurry: true,
          askedToKeepSecret: false,
          askedForCode: false,
          newBeneficiary: true,
        },
        level: "DANGEROUS",
        score: 85,
        signals: ["new_beneficiary", "call_in_progress", "urgency_pressure"],
        pauseSeconds: 60,
        userDecision: "CANCELLED",
        decisionAfterMs: 14200,
      },
    });

    console.log(
      `  ✓ ${p.name} (${p.profile}): ${createdAccounts.length} accounts, ${p.transactions.length} transactions, ${p.beneficiaries.length} beneficiaries`,
    );
  }

  console.log("Seed complete. TeamMember table intentionally left untouched.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
