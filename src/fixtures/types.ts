export type FixtureRiskLevel = "SAFE" | "SUSPICIOUS" | "DANGEROUS";

export interface LocalizedCopy {
  fr: string;
  en: string;
  ar: string;
}

export interface LinkFixture {
  id: string;
  url: string;
  contextText?: string;
  expectedLevel: FixtureRiskLevel;
  category:
    | "official"
    | "legitimate_partner"
    | "lookalike"
    | "brand_stuffing"
    | "ip_host"
    | "no_https"
    | "shortener"
    | "suspicious_tld"
    | "at_trick"
    | "excessive_subdomains"
    | "obfuscated_query"
    | "punycode";
  label: LocalizedCopy;
}

export interface QrFixture {
  id: string;
  payload: string;
  expectedLevel: FixtureRiskLevel;
  qrType: "url" | "tel" | "smsto" | "wifi" | "payment" | "mailto";
  label: LocalizedCopy;
}

export interface SmsFixture {
  id: string;
  locale: "fr" | "en" | "ar";
  sender: string;
  text: string;
  expectedLevel: FixtureRiskLevel;
  scamType: string;
  label: LocalizedCopy;
}

export interface CallScriptLine {
  speaker: "caller" | "client";
  text: LocalizedCopy;
  clueId?: string;
  clueLabel?: LocalizedCopy;
  riskDelta?: number;
}

export interface CallScriptFixture {
  id: string;
  title: LocalizedCopy;
  callerLabel: LocalizedCopy;
  callerDisplay: string;
  verifiedByBank: boolean;
  expectedLevel: FixtureRiskLevel;
  profileTarget: "SENIOR" | "STUDENT" | "ENTREPRENEUR";
  lines: CallScriptLine[];
  summary: LocalizedCopy;
  redFlags: {
    fr: string[];
    en: string[];
    ar: string[];
  };
  recommendedAction: LocalizedCopy;
}
