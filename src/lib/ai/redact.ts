export type MaskedItemType =
  | "card_number"
  | "iban_rib"
  | "email"
  | "phone"
  | "otp_code";

export interface RedactionResult {
  redactedText: string;
  maskedItems: MaskedItemType[];
}

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

// International IBAN (e.g. MA64011519000001205000534921) or grouped 24-digit Moroccan RIB
const IBAN_REGEX =
  /(?<![\p{L}\p{N}])[A-Z]{2}\d{2}(?:[\s-]?[A-Z0-9]){10,30}(?![\p{L}\p{N}])/giu;
const RIB_24_REGEX = /(?<!\d)\d(?:[\s-]?\d){23}(?!\d)/g;

// Payment card numbers (13 to 19 digits, optionally separated by spaces or dashes)
const CARD_REGEX = /(?<!\d)\d(?:[ -]?\d){12,18}(?!\d)/g;

// OTP-like 4 to 8 digit codes near OTP/code keywords across FR / EN / AR / Darija
const OTP_CONTEXT_REGEX =
  /((?<![\p{L}\p{N}_])(?:otp|code(?:\s*(?:sms|secret|pin|confirmation|vérification|verification|dyal))?|pin|cvv|passcode|mot\s*de\s*passe|كود|رمز(?:\s*(?:التحقق|السري))?)(?![\p{L}\p{N}_])\s*(?::|est|is|=|هو)?\s*)(\d{4,8})(?!\d)/giu;

// Moroccan (+212, 00212, 05/06/07) and general international phone numbers
const PHONE_REGEX =
  /(?:(?:\+|00)\d{1,3}[\s.-]?(?:\(0\)[\s.-]?)?\d(?:[\s.-]?\d){6,12}|(?<!\d)0[5-7](?:[\s.-]?\d{2}){4}(?!\d))/g;

/**
 * Strips sensitive banking/personal identifiers BEFORE any external AI call or DB persistence.
 */
export function redactPII(input: string): RedactionResult {
  const masked = new Set<MaskedItemType>();
  let text = input;

  text = text.replace(EMAIL_REGEX, () => {
    masked.add("email");
    return "[REDACTED_EMAIL]";
  });

  text = text.replace(IBAN_REGEX, (match) => {
    const alnumCount = match.replace(/[\s-]/g, "").length;
    if (alnumCount >= 14 && alnumCount <= 34 && /\d{4,}/.test(match)) {
      masked.add("iban_rib");
      return "[REDACTED_IBAN_RIB]";
    }
    return match;
  });

  text = text.replace(RIB_24_REGEX, (match) => {
    const digits = match.replace(/\D/g, "");
    if (digits.length === 24) {
      masked.add("iban_rib");
      return "[REDACTED_IBAN_RIB]";
    }
    return match;
  });

  text = text.replace(CARD_REGEX, (match) => {
    const digits = match.replace(/\D/g, "");
    if (digits.length >= 13 && digits.length <= 19) {
      masked.add("card_number");
      return "[REDACTED_CARD]";
    }
    return match;
  });

  text = text.replace(OTP_CONTEXT_REGEX, (_full, prefix: string) => {
    masked.add("otp_code");
    return `${prefix}[REDACTED_OTP]`;
  });

  text = text.replace(PHONE_REGEX, (match) => {
    const digits = match.replace(/\D/g, "");
    if (digits.length >= 9 && digits.length <= 15) {
      masked.add("phone");
      return "[REDACTED_PHONE]";
    }
    return match;
  });

  return {
    redactedText: text,
    maskedItems: Array.from(masked),
  };
}

/**
 * Masks API-key-like strings (e.g. Google AIza... tokens) before writing logs.
 */
export function redactSecretsFromLogs(input: string): string {
  return input
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, "[REDACTED_API_KEY]")
    .replace(/(Bearer\s+)[A-Za-z0-9._-]+/gi, "$1[REDACTED_TOKEN]");
}
