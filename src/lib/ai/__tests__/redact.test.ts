import { describe, expect, it } from "vitest";
import { redactPII, redactSecretsFromLogs } from "@/lib/ai/redact";

describe("redactPII", () => {
  it("masks card numbers, IBANs, Moroccan 24-digit RIBs, phones, emails, and OTP codes", () => {
    const raw = [
      "Contact john.doe@example.com or +212 6 12 34 56 78 (or 0612345678).",
      "Card 4532 1234 5678 9010 on IBAN MA64011519000001205000534921",
      "RIB 011780000012345678901234",
      "Mon code OTP est 482910 et رمز التحقق 9931.",
    ].join(" ");

    const result = redactPII(raw);

    expect(result.redactedText).not.toContain("john.doe@example.com");
    expect(result.redactedText).not.toContain("0612345678");
    expect(result.redactedText).not.toContain("4532 1234 5678 9010");
    expect(result.redactedText).not.toContain("MA64011519000001205000534921");
    expect(result.redactedText).not.toContain("011780000012345678901234");
    expect(result.redactedText).not.toContain("482910");
    expect(result.redactedText).not.toContain("9931");

    expect(result.redactedText).toContain("[REDACTED_EMAIL]");
    expect(result.redactedText).toContain("[REDACTED_PHONE]");
    expect(result.redactedText).toContain("[REDACTED_CARD]");
    expect(result.redactedText).toContain("[REDACTED_IBAN_RIB]");
    expect(result.redactedText).toContain("[REDACTED_OTP]");

    expect(result.maskedItems).toEqual(
      expect.arrayContaining([
        "email",
        "phone",
        "card_number",
        "iban_rib",
        "otp_code",
      ]),
    );
  });

  it("leaves normal non-PII text intact", () => {
    const text = "Votre relevé mensuel du 2026 est disponible dans votre application.";
    const result = redactPII(text);
    expect(result.redactedText).toBe(text);
    expect(result.maskedItems).toEqual([]);
  });

  it("masks AIza API keys and Bearer tokens from logs", () => {
    const raw =
      "Request failed with key AIzaSyD83ksl39201948239048230948 and Bearer secretToken123";
    const cleaned = redactSecretsFromLogs(raw);
    expect(cleaned).not.toContain("AIzaSyD83ksl39201948239048230948");
    expect(cleaned).not.toContain("secretToken123");
    expect(cleaned).toContain("[REDACTED_API_KEY]");
    expect(cleaned).toContain("Bearer [REDACTED_TOKEN]");
  });
});
