import { describe, expect, it } from "vitest";
import {
  CALL_SCRIPT_FIXTURES,
  LINK_FIXTURES,
  QR_FIXTURES,
  SMS_FIXTURES,
} from "@/fixtures";
import { buildHeuristicCallResult } from "@/lib/ai/call-heuristics";
import { heuristicPreScore, toUnifiedRiskLevelForTest } from "./fixture-helpers";
import { analyzeLinkStatic } from "@/lib/ai/link-heuristics";
import {
  mergeAnalysisResults,
  mergeCallResults,
  mergeLinkResults,
} from "@/lib/ai/merge";
import { buildHeuristicAnalysisResult } from "@/lib/ai/heuristics";

describe("Vigilance IA fixture accuracy", () => {
  it("matches expected risk level on all 40 LINK_FIXTURES", () => {
    for (const fixture of LINK_FIXTURES) {
      const result = analyzeLinkStatic({
        input: fixture.url,
        contextText: fixture.contextText,
        inputType: "link",
        locale: "fr",
      });
      expect(
        result.riskLevel,
        `Link fixture ${fixture.id} (${fixture.url}) scored ${result.riskScore}`,
      ).toBe(fixture.expectedLevel);
    }
  });

  it("matches expected risk level on all 10 QR_FIXTURES", () => {
    for (const fixture of QR_FIXTURES) {
      const result = analyzeLinkStatic({
        input: fixture.payload,
        inputType: "qr",
        locale: "fr",
      });
      expect(
        result.riskLevel,
        `QR fixture ${fixture.id} (${fixture.payload}) scored ${result.riskScore}`,
      ).toBe(fixture.expectedLevel);
    }
  });

  it("matches expected risk level on all 15 SMS_FIXTURES", () => {
    for (const fixture of SMS_FIXTURES) {
      const result = heuristicPreScore(fixture.text, "SMS");
      expect(
        toUnifiedRiskLevelForTest(result.riskLevel),
        `SMS fixture ${fixture.id} scored ${result.riskScore}`,
      ).toBe(fixture.expectedLevel);
    }
  });

  it("matches expected risk level on all 12 CALL_SCRIPT_FIXTURES", () => {
    for (const fixture of CALL_SCRIPT_FIXTURES) {
      const transcript = fixture.lines.map((l) => l.text.fr).join("\n");
      const result = buildHeuristicCallResult(transcript, "fr");
      expect(
        result.riskLevel,
        `Call fixture ${fixture.id} scored ${result.riskScore}`,
      ).toBe(fixture.expectedLevel);
    }
  });
});

describe("Safety invariant: AI can never downgrade a heuristic RED", () => {
  it("prevents AI from downgrading a DANGEROUS link result", () => {
    const heuristic = analyzeLinkStatic({
      input: "https://banqve-demo.example/connexion-urgente",
      contextText: "Votre compte sera bloqué dans 24h",
      inputType: "link",
      locale: "fr",
    });
    expect(heuristic.riskLevel).toBe("DANGEROUS");

    const merged = mergeLinkResults(
      heuristic,
      {
        riskScore: 5,
        riskLevel: "SAFE",
        summary: "Looks harmless",
        clues: [],
        recommendedReflex: heuristic.recommendedReflex,
        doNot: heuristic.doNot,
        language: "fr",
      },
      "fr",
    );
    expect(merged.riskLevel).toBe("DANGEROUS");
    expect(merged.riskScore).toBeGreaterThanOrEqual(70);
  });

  it("prevents AI from downgrading a DANGEROUS call or SMS result", () => {
    const smsHeuristic = buildHeuristicAnalysisResult(
      "Dictez-moi le code OTP reçu par SMS immédiatement",
      "SMS",
      "fr",
    );
    expect(smsHeuristic.riskLevel).toBe("dangerous");

    const smsMerged = mergeAnalysisResults(
      smsHeuristic,
      {
        ...smsHeuristic,
        riskScore: 10,
        riskLevel: "safe",
        scamType: "legitimate",
      },
      "fr",
    );
    expect(smsMerged.riskLevel).toBe("dangerous");

    const callHeuristic = buildHeuristicCallResult(
      "Dictez-moi immédiatement le code OTP à 6 chiffres et gardez cet appel confidentiel.",
      "fr",
    );
    expect(callHeuristic.riskLevel).toBe("DANGEROUS");

    const callMerged = mergeCallResults(
      callHeuristic,
      {
        ...callHeuristic,
        riskScore: 12,
        riskLevel: "SAFE",
        scamType: "legitimate",
      },
      "fr",
    );
    expect(callMerged.riskLevel).toBe("DANGEROUS");
  });
});
