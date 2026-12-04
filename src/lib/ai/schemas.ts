import { z } from "zod";

export const LocaleSchema = z.enum(["fr", "en", "ar"]);
export type AiLocale = z.infer<typeof LocaleSchema>;

export const ChannelSchema = z.enum(["SMS", "EMAIL", "URL", "CALL", "WHATSAPP"]);
export type AiChannel = z.infer<typeof ChannelSchema>;

export const RiskLevelSchema = z.enum(["safe", "suspicious", "dangerous"]);
export type AiRiskLevel = z.infer<typeof RiskLevelSchema>;

export const ScamTypeSchema = z.enum([
  "phishing_sms",
  "vishing_fake_advisor",
  "otp_theft",
  "whatsapp_family_emergency",
  "fake_marketplace",
  "investment_crypto",
  "fake_refund_admin",
  "legitimate",
  "other",
]);
export type AiScamType = z.infer<typeof ScamTypeSchema>;

export const ReflexPhaseSchema = z.enum(["STOP", "VERIFY", "REPORT"]);

export const ReflexStepSchema = z.object({
  phase: ReflexPhaseSchema,
  action: z.string().trim().min(1).max(300),
});

export const RedFlagItemSchema = z.object({
  label: z.string().trim().min(1).max(120),
  explanation: z.string().trim().min(1).max(360),
});

export const AnalysisResultSchema = z.object({
  riskScore: z.number().int().min(0).max(100),
  riskLevel: RiskLevelSchema,
  scamType: ScamTypeSchema,
  whatTheyWant: z.string().trim().min(1).max(320),
  redFlags: z.array(RedFlagItemSchema).max(8),
  recommendedReflex: z.array(ReflexStepSchema).min(3).max(6),
  doNot: z.array(z.string().trim().min(1).max(240)).max(6),
  reportTo: z.string().trim().min(1).max(300),
  confidence: z.number().min(0).max(1),
  language: LocaleSchema,
});

export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;

export const AnalyzeImageSchema = z.object({
  mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  base64Data: z.string().min(16).max(4_500_000),
});

export const AnalyzeRequestSchema = z
  .object({
    message: z.string().trim().max(4000).default(""),
    channel: ChannelSchema.default("SMS"),
    locale: LocaleSchema.default("fr"),
    image: AnalyzeImageSchema.optional(),
  })
  .refine(
    (data) => data.message.length >= 3 || data.image !== undefined,
    {
      message: "Provide a message of at least 3 characters or an image.",
      path: ["message"],
    },
  );

export type AnalyzeRequest = z.infer<typeof AnalyzeRequestSchema>;

export const GuardVerdictSchema = z.enum(["green", "amber", "red"]);
export type GuardVerdictType = z.infer<typeof GuardVerdictSchema>;

export const GuardResultSchema = z.object({
  verdict: GuardVerdictSchema,
  riskScore: z.number().int().min(0).max(100),
  reasons: z.array(z.string().trim().min(1).max(260)).max(8),
  reflexSteps: z.array(ReflexStepSchema).min(3).max(6),
  coolingOffSeconds: z.number().int().min(0).max(300),
});

export type GuardResult = z.infer<typeof GuardResultSchema>;

export const GuardContextSchema = z.object({
  someoneCalledMe: z.boolean().default(false),
  toldToHurry: z.boolean().default(false),
  askedToKeepSecret: z.boolean().default(false),
  newBeneficiary: z.boolean().default(false),
  askedForCode: z.boolean().default(false),
});

export type GuardContext = z.infer<typeof GuardContextSchema>;

export const GuardRequestSchema = z.object({
  amount: z.number().positive().max(1_000_000),
  beneficiaryId: z.string().trim().min(1).max(64).optional(),
  beneficiaryName: z.string().trim().min(1).max(120),
  beneficiaryIban: z.string().trim().min(4).max(48).optional(),
  isNewBeneficiary: z.boolean().default(false),
  note: z.string().trim().max(500).optional(),
  locale: LocaleSchema.default("fr"),
  context: GuardContextSchema.default({
    someoneCalledMe: false,
    toldToHurry: false,
    askedToKeepSecret: false,
    newBeneficiary: false,
    askedForCode: false,
  }),
  userDecision: z.enum(["PROCEEDED", "CANCELLED", "VERIFIED_FIRST"]).optional(),
});

export type GuardRequest = z.infer<typeof GuardRequestSchema>;

export const CoachModeSchema = z.enum(["coach", "scammer-roleplay"]);
export type CoachMode = z.infer<typeof CoachModeSchema>;

export const CoachMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(1000),
});

export const CoachRequestSchema = z.object({
  mode: CoachModeSchema.default("coach"),
  locale: LocaleSchema.default("fr"),
  scenarioId: z.string().trim().max(80).optional(),
  messages: z.array(CoachMessageSchema).min(1).max(12),
});

export type CoachRequest = z.infer<typeof CoachRequestSchema>;
