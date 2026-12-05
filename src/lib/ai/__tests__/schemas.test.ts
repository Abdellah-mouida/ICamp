import { describe, expect, it } from "vitest";
import {
  AnalysisResultSchema,
  AnalyzeRequestSchema,
  CoachRequestSchema,
  GuardRequestSchema,
} from "@/lib/ai/schemas";

describe("AI Zod schemas", () => {
  it("accepts a valid AnalysisResult payload", () => {
    const parsed = AnalysisResultSchema.safeParse({
      riskScore: 88,
      riskLevel: "dangerous",
      scamType: "otp_theft",
      whatTheyWant: "Capture your SMS verification code.",
      redFlags: [
        {
          label: "OTP request",
          explanation: "Banks never ask for SMS codes by phone.",
        },
      ],
      recommendedReflex: [
        { phase: "STOP", action: "Hang up immediately." },
        { phase: "VERIFY", action: "Open the official banking app." },
        { phase: "REPORT", action: "Log the attempt in Vigilance IA." },
      ],
      doNot: ["Never share an OTP code."],
      reportTo: "https://www.attijariwafabank.com/fr/contact",
      confidence: 0.92,
      language: "en",
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects out-of-range riskScore or invalid enum in AnalysisResult", () => {
    const parsed = AnalysisResultSchema.safeParse({
      riskScore: 140,
      riskLevel: "critical",
      scamType: "otp_theft",
      whatTheyWant: "Steal code",
      redFlags: [],
      recommendedReflex: [
        { phase: "STOP", action: "Stop" },
        { phase: "VERIFY", action: "Verify" },
        { phase: "REPORT", action: "Report" },
      ],
      doNot: [],
      reportTo: "Official link",
      confidence: 0.8,
      language: "fr",
    });
    expect(parsed.success).toBe(false);
  });

  it("enforces message length caps on AnalyzeRequest and CoachRequest", () => {
    const tooLongAnalyze = AnalyzeRequestSchema.safeParse({
      message: "a".repeat(4001),
      channel: "SMS",
      locale: "fr",
    });
    expect(tooLongAnalyze.success).toBe(false);

    const tooLongCoach = CoachRequestSchema.safeParse({
      mode: "coach",
      locale: "fr",
      messages: [{ role: "user", content: "x".repeat(1001) }],
    });
    expect(tooLongCoach.success).toBe(false);
  });

  it("rejects non-positive transfer amounts in GuardRequest", () => {
    const parsed = GuardRequestSchema.safeParse({
      amount: -50,
      beneficiaryName: "Test",
      locale: "fr",
    });
    expect(parsed.success).toBe(false);
  });
});
