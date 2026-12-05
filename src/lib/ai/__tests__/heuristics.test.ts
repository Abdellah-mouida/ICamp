import { describe, expect, it } from "vitest";
import {
  buildHeuristicAnalysisResult,
  evaluateGuardHeuristics,
  heuristicPreScore,
} from "@/lib/ai/heuristics";

describe("heuristicPreScore", () => {
  it("flags French fake bank advisor OTP scam as dangerous", () => {
    const result = heuristicPreScore(
      "Bonjour, service fraude de votre banque. Dictez-moi le code OTP reçu par SMS immédiatement avant blocage.",
      "CALL",
    );
    expect(result.riskLevel).toBe("dangerous");
    expect(result.riskScore).toBeGreaterThanOrEqual(70);
    expect(result.scamType).toBe("vishing_fake_advisor");
  });

  it("flags English phishing SMS with lookalike URL", () => {
    const result = heuristicPreScore(
      "URGENT: Your card is suspended. Verify within 24h at https://wafa-secure-verif.xyz",
      "SMS",
    );
    expect(result.riskLevel).toBe("suspicious");
    expect(result.scamType).toBe("phishing_sms");
  });

  it("flags Arabic WhatsApp urgency scam", () => {
    const result = heuristicPreScore(
      "مرحباً أمي، غيرت رقمي لأن هاتفي تعطل. أحتاج تحويل عاجل اليوم عبر هذا الحساب.",
      "WHATSAPP",
    );
    expect(result.riskLevel).not.toBe("safe");
    expect(result.scamType).toBe("whatsapp_family_emergency");
  });

  it("flags Darija OTP / urgent transfer scam", () => {
    const result = heuristicPreScore(
      "Khouya darori daba sift lflouss w code dyal SMS bash n7ello lcompte",
      "WHATSAPP",
    );
    expect(result.riskLevel).toBe("dangerous");
    expect(result.signals.map((s) => s.id)).toContain("otp_request");
  });

  it("avoids false positives on legitimate monthly statement notices", () => {
    const result = heuristicPreScore(
      "Info Banque Démo : Votre relevé mensuel est disponible dans votre espace client habituel.",
      "EMAIL",
    );
    expect(result.riskLevel).toBe("safe");
    expect(result.riskScore).toBeLessThan(35);
    expect(result.scamType).toBe("legitimate");
  });

  it("avoids false positives on legitimate 3DS code notice warning never to share", () => {
    const result = heuristicPreScore(
      "Banque Démo: Code [REDACTED_OTP] for your 240.00 MAD payment at LIBRAIRIE CENTRALE. Never share this code with anyone.",
      "SMS",
    );
    expect(result.riskLevel).toBe("safe");
  });

  it("builds a complete AnalysisResult in the requested locale", () => {
    const full = buildHeuristicAnalysisResult(
      "URGENT click https://poste-ma-suivi.top for refund",
      "SMS",
      "en",
    );
    expect(full.language).toBe("en");
    expect(full.recommendedReflex.map((r) => r.phase)).toEqual([
      "STOP",
      "VERIFY",
      "REPORT",
    ]);
  });
});

describe("evaluateGuardHeuristics", () => {
  it("returns DANGEROUS verdict when caller asked for OTP code and secrecy", () => {
    const guard = evaluateGuardHeuristics({
      amount: 6000,
      beneficiaryName: "Compte Inconnu",
      isNewBeneficiary: true,
      locale: "fr",
      context: {
        someoneCalledMe: true,
        toldToHurry: true,
        askedToKeepSecret: true,
        newBeneficiary: true,
        askedForCode: true,
      },
    });
    expect(guard.verdict).toBe("DANGEROUS");
    expect(guard.coolingOffSeconds).toBeGreaterThanOrEqual(60);
  });

  it("returns SAFE verdict for low-risk routine transfer", () => {
    const guard = evaluateGuardHeuristics({
      amount: 350,
      beneficiaryName: "Loyer Appartement",
      isNewBeneficiary: false,
      locale: "fr",
      context: {
        someoneCalledMe: false,
        toldToHurry: false,
        askedToKeepSecret: false,
        newBeneficiary: false,
        askedForCode: false,
      },
    });
    expect(guard.verdict).toBe("SAFE");
    expect(guard.coolingOffSeconds).toBe(0);
  });

  it("triggers SUSPICIOUS adaptive pause (12s) on newDevice + unusualHour", () => {
    const guard = evaluateGuardHeuristics({
      amount: 1200,
      beneficiaryName: "Karim Demo",
      isNewBeneficiary: false,
      locale: "fr",
      context: {
        someoneCalledMe: false,
        toldToHurry: false,
        askedToKeepSecret: false,
        newBeneficiary: false,
        askedForCode: false,
        newDevice: true,
        unusualHour: true,
      },
    });
    expect(guard.verdict).toBe("SUSPICIOUS");
    expect(guard.coolingOffSeconds).toBe(12);
  });
});
