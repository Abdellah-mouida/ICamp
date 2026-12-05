import { z } from "zod";

export const LocaleSchema = z.enum(["fr", "en", "ar"]);
export type AiLocale = z.infer<typeof LocaleSchema>;

export const UnifiedRiskLevelSchema = z.enum(["SAFE", "SUSPICIOUS", "DANGEROUS"]);
export type UnifiedRiskLevel = z.infer<typeof UnifiedRiskLevelSchema>;

export const UserProfileSchema = z.enum(["SENIOR", "STUDENT", "ENTREPRENEUR"]);
export type UserProfileType = z.infer<typeof UserProfileSchema>;

export const ChannelSchema = z.enum([
  "SMS",
  "EMAIL",
  "URL",
  "CALL",
  "WHATSAPP",
  "LINK",
  "QR",
]);
export type AiChannel = z.infer<typeof ChannelSchema>;

export const RiskLevelSchema = z.enum(["safe", "suspicious", "dangerous"]);
export type AiRiskLevel = z.infer<typeof RiskLevelSchema>;

export function toUnifiedRiskLevel(level: AiRiskLevel): UnifiedRiskLevel {
  if (level === "dangerous") return "DANGEROUS";
  if (level === "suspicious") return "SUSPICIOUS";
  return "SAFE";
}

export function toLowerRiskLevel(level: UnifiedRiskLevel): AiRiskLevel {
  if (level === "DANGEROUS") return "dangerous";
  if (level === "SUSPICIOUS") return "suspicious";
  return "safe";
}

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

// --- Keno Link & QR schemas ---

export const LinkInputTypeSchema = z.enum(["link", "qr"]);
export type LinkInputType = z.infer<typeof LinkInputTypeSchema>;

export const LinkSegmentSchema = z.object({
  text: z.string().min(1).max(500),
  risk: UnifiedRiskLevelSchema,
});
export type LinkSegment = z.infer<typeof LinkSegmentSchema>;

export const LinkClueSchema = z.object({
  id: z.string().trim().min(1).max(64),
  severity: UnifiedRiskLevelSchema,
  label: z.string().trim().min(1).max(140),
  explanation: z.string().trim().min(1).max(320),
});
export type LinkClue = z.infer<typeof LinkClueSchema>;

export const LinkAiOutputSchema = z.object({
  riskScore: z.number().int().min(0).max(100),
  riskLevel: UnifiedRiskLevelSchema,
  summary: z.string().trim().min(1).max(320),
  clues: z.array(LinkClueSchema).max(8),
  recommendedReflex: z.array(ReflexStepSchema).min(3).max(6),
  doNot: z.array(z.string().trim().min(1).max(240)).max(6),
  language: LocaleSchema,
});
export type LinkAiOutput = z.infer<typeof LinkAiOutputSchema>;

export const LinkAnalysisResultSchema = LinkAiOutputSchema.extend({
  inputType: LinkInputTypeSchema,
  normalizedDomain: z.string().nullable(),
  extractedUrl: z.string().nullable(),
  qrPayloadType: z.string().nullable(),
  segments: z.array(LinkSegmentSchema),
  reportTo: z.string().trim().min(1).max(300),
  staticOnly: z.literal(true),
});
export type LinkAnalysisResult = z.infer<typeof LinkAnalysisResultSchema>;

export const LinkCheckRequestSchema = z.object({
  input: z.string().trim().min(2).max(2500),
  contextText: z.string().trim().max(1500).optional(),
  inputType: LinkInputTypeSchema.default("link"),
  locale: LocaleSchema.default("fr"),
});
export type LinkCheckRequest = z.infer<typeof LinkCheckRequestSchema>;

// --- Keno Call schemas ---

export const CallAnalysisResultSchema = z.object({
  riskScore: z.number().int().min(0).max(100),
  riskLevel: UnifiedRiskLevelSchema,
  scamType: ScamTypeSchema,
  summary: z.string().trim().min(1).max(320),
  whatTheyWant: z.string().trim().min(1).max(320),
  clues: z.array(LinkClueSchema).max(8),
  recommendedReflex: z.array(ReflexStepSchema).min(3).max(6),
  doNot: z.array(z.string().trim().min(1).max(240)).max(6),
  reportTo: z.string().trim().min(1).max(300),
  simulationOnly: z.literal(true),
  language: LocaleSchema,
});
export type CallAnalysisResult = z.infer<typeof CallAnalysisResultSchema>;

export const CallCheckRequestSchema = z.object({
  transcript: z.string().trim().min(5).max(5000),
  scenarioId: z.string().trim().max(80).optional(),
  locale: LocaleSchema.default("fr"),
});
export type CallCheckRequest = z.infer<typeof CallCheckRequestSchema>;

// --- Keno Pause schemas (unified SAFE / SUSPICIOUS / DANGEROUS) ---

export const GuardVerdictSchema = UnifiedRiskLevelSchema;
export type GuardVerdictType = z.infer<typeof GuardVerdictSchema>;

export const GuardResultSchema = z.object({
  verdict: GuardVerdictSchema,
  riskScore: z.number().int().min(0).max(100),
  reasons: z.array(z.string().trim().min(1).max(260)).max(8),
  reflexSteps: z.array(ReflexStepSchema).min(3).max(6),
  coolingOffSeconds: z.number().int().min(0).max(300),
});

export type GuardResult = z.infer<typeof GuardResultSchema>;
export type PauseResult = GuardResult;

export const GuardContextSchema = z.object({
  someoneCalledMe: z.boolean().default(false),
  toldToHurry: z.boolean().default(false),
  askedToKeepSecret: z.boolean().default(false),
  newBeneficiary: z.boolean().default(false),
  askedForCode: z.boolean().default(false),
  unusualAmount: z.boolean().optional(),
  unusualHour: z.boolean().optional(),
  newDevice: z.boolean().optional(),
});

export type GuardContext = z.infer<typeof GuardContextSchema>;
export const PauseContextSchema = GuardContextSchema;
export type PauseContext = GuardContext;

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
  userDecision: z
    .enum(["PROCEEDED", "CANCELLED", "VERIFIED_FIRST", "REPORTED"])
    .optional(),
  decisionAfterMs: z.number().int().min(0).max(3_600_000).optional(),
});

export type GuardRequest = z.infer<typeof GuardRequestSchema>;
export const PauseRequestSchema = GuardRequestSchema;
export type PauseRequest = GuardRequest;

// --- Ask Keno schemas ---

export const CoachModeSchema = z.enum(["coach", "scammer-roleplay"]);
export type CoachMode = z.infer<typeof CoachModeSchema>;

export const CoachBehaviorFlagsSchema = z.object({
  newDevice: z.boolean().default(false),
  newBeneficiary: z.boolean().default(false),
  unusualAmount: z.boolean().default(false),
  activeCall: z.boolean().default(false),
  unusualHour: z.boolean().default(false),
});
export type CoachBehaviorFlags = z.infer<typeof CoachBehaviorFlagsSchema>;

export const CoachMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(1000),
});

export const CoachRequestSchema = z.object({
  mode: CoachModeSchema.default("coach"),
  locale: LocaleSchema.default("fr"),
  profile: UserProfileSchema.optional(),
  scenarioId: z.string().trim().max(80).optional(),
  analysisSummary: z.string().trim().max(600).optional(),
  behaviorFlags: CoachBehaviorFlagsSchema.optional(),
  messages: z.array(CoachMessageSchema).min(1).max(12),
});

export type CoachRequest = z.infer<typeof CoachRequestSchema>;
