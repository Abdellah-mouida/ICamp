import { heuristicPreScore } from "@/lib/ai/heuristics";
import { getOfficialBankContactUrl } from "@/lib/ai/prompts";
import type {
  AiLocale,
  LinkAnalysisResult,
  LinkClue,
  LinkInputType,
  LinkSegment,
  UnifiedRiskLevel,
} from "@/lib/ai/schemas";

const DEFAULT_OFFICIAL_DOMAINS = [
  "banque-demo.example",
  "injaz-maroc.example",
  "fondation-demo.example",
  "service-public-demo.example",
];

const SHORTENER_HOSTS = new Set([
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "is.gd",
  "rb.gy",
  "ow.ly",
  "short.test",
  "tiny.test",
  "raccourci.example",
]);

const SUSPICIOUS_TLDS = new Set([
  "xyz",
  "top",
  "click",
  "icu",
  "work",
  "buzz",
  "tk",
  "ml",
  "ga",
  "cf",
  "gq",
  "cfd",
]);

const PROTECTED_BRAND_WORDS = [
  "banque-demo",
  "banque",
  "attijariwafa",
  "attijari",
  "wafa",
  "cih",
  "bmce",
  "poste",
  "impots",
  "douane",
  "dgi",
  "cnss",
  "3ds",
  "fidelite",
];

const ACTION_OR_LURE_WORDS = [
  "secure",
  "securite",
  "verif",
  "verification",
  "debloquer",
  "confirmer",
  "update",
  "alerte",
  "carte",
  "compte",
  "remboursement",
  "annulation",
  "cadeau",
  "frais",
  "support",
  "login",
  "auth",
  "otp",
  "pin",
  "cvv",
  "rib",
];

const SENSITIVE_PATH_REGEX =
  /(otp|pin|cvv|code[-_]?sms|mot[-_]?de[-_]?passe|confirmer[-_]?rib|carte[-_]?bancaire|debloquer|verify[-_]?otp|verification[-_]?pin|payer[-_]?carte)/i;

const LOOKALIKE_TARGETS = [
  "banque-demo",
  "attijariwafa",
  "wafacash",
  "poste-ma",
  "banquedemo",
];

export function getOfficialDomains(): string[] {
  const fromEnv = (process.env.OFFICIAL_DOMAINS ?? "")
    .split(",")
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean);
  return Array.from(new Set([...DEFAULT_OFFICIAL_DOMAINS, ...fromEnv]));
}

export function isAllowlistedDomain(
  hostname: string,
  allowlist: string[] = getOfficialDomains(),
): boolean {
  const clean = hostname.toLowerCase().replace(/\.$/, "");
  return allowlist.some(
    (domain) => clean === domain || clean.endsWith(`.${domain}`),
  );
}

export function extractUrlsFromText(text: string): string[] {
  const matches = text.match(/https?:\/\/[^\s<>"')]+/gi) ?? [];
  return Array.from(new Set(matches.map((u) => u.replace(/[.,;!?]+$/, ""))));
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array.from({ length: n + 1 }, () => 0),
  );
  for (let i = 0; i <= m; i += 1) dp[i]![0] = i;
  for (let j = 0; j <= n; j += 1) dp[0]![j] = j;

  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i]![j] = Math.min(
        dp[i - 1]![j]! + 1,
        dp[i]![j - 1]! + 1,
        dp[i - 1]![j - 1]! + cost,
      );
    }
  }
  return dp[m]![n]!;
}

function normalizeHomoglyphs(label: string): string {
  return label
    .toLowerCase()
    .replace(/0/g, "o")
    .replace(/1/g, "l")
    .replace(/vv/g, "w")
    .replace(/rn/g, "m")
    .replace(/qve/g, "que")
    .replace(/é|è|ê/g, "e");
}

function hasLookalikeLabel(hostname: string): boolean {
  const labels = hostname.toLowerCase().split(".");
  for (const rawLabel of labels) {
    if (!rawLabel || rawLabel.length < 5) continue;
    const normalized = normalizeHomoglyphs(rawLabel);
    for (const target of LOOKALIKE_TARGETS) {
      if (rawLabel === target) continue;
      if (normalized === target) return true;
      if (normalized.includes("banquedemo") || normalized.includes("banque-demo")) {
        if (rawLabel !== "banque-demo") return true;
      }
      const dist = levenshtein(rawLabel, target);
      if (dist >= 1 && dist <= 2) return true;
    }
  }
  return false;
}

function isIpHost(hostname: string): boolean {
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) return true;
  if (hostname.startsWith("[") && hostname.endsWith("]")) return true;
  return false;
}

export function scoreToUnifiedLevel(score: number): UnifiedRiskLevel {
  if (score >= 70) return "DANGEROUS";
  if (score >= 30) return "SUSPICIOUS";
  return "SAFE";
}

function copyClue(
  id: string,
  severity: UnifiedRiskLevel,
  locale: AiLocale,
  labels: Record<AiLocale, { label: string; explanation: string }>,
): LinkClue {
  return {
    id,
    severity,
    label: labels[locale].label,
    explanation: labels[locale].explanation,
  };
}

/**
 * Strictly STATIC-ONLY link and QR analyzer.
 * NEVER fetches, resolves, or opens any submitted URL (SSRF & client safety).
 */
export function analyzeLinkStatic(params: {
  input: string;
  contextText?: string;
  inputType?: LinkInputType;
  locale?: AiLocale;
}): LinkAnalysisResult {
  const locale = params.locale ?? "fr";
  const inputType = params.inputType ?? "link";
  const trimmed = params.input.trim();
  const contextText = (params.contextText ?? "").trim();
  const officialUrl = getOfficialBankContactUrl();
  const allowlist = getOfficialDomains();

  const clues: LinkClue[] = [];
  let score = 4;

  // --- QR Special Payloads (WIFI:, tel:, smsto:, pay://, mailto:) ---
  const lower = trimmed.toLowerCase();
  if (lower.startsWith("wifi:")) {
    score = 48;
    clues.push(
      copyClue("qr_wifi", "SUSPICIOUS", locale, {
        fr: {
          label: "Connexion automatique Wi-Fi",
          explanation:
            "Ce QR code connecte votre téléphone à un réseau Wi-Fi inconnu pouvant intercepter votre trafic.",
        },
        en: {
          label: "Auto Wi-Fi connection payload",
          explanation:
            "This QR code joins an unverified Wi-Fi network that could intercept unencrypted traffic.",
        },
        ar: {
          label: "اتصال تلقائي بشبكة Wi-Fi",
          explanation:
            "يربطك هذا الرمز بشبكة واي فاي غير موثوقة قد تعرض اتصالك للخطر.",
        },
      }),
    );
    return finalizeLinkResult({
      inputType,
      rawInput: trimmed,
      extractedUrl: null,
      normalizedDomain: null,
      qrPayloadType: "wifi",
      score,
      clues,
      segments: [{ text: trimmed, risk: "SUSPICIOUS" }],
      locale,
      officialUrl,
    });
  }

  if (lower.startsWith("pay://") || lower.startsWith("upi://")) {
    score = 84;
    clues.push(
      copyClue("qr_payment", "DANGEROUS", locale, {
        fr: {
          label: "Ordre de paiement pré-rempli",
          explanation:
            "Ce QR code tente de déclencher un virement automatique vers un bénéficiaire externe.",
        },
        en: {
          label: "Pre-filled payment transfer QR",
          explanation:
            "This QR payload tries to launch a pre-filled transfer to an unverified recipient.",
        },
        ar: {
          label: "أمر تحويل مالي مسبق التعبئة",
          explanation:
            "يحاول هذا الرمز إطلاق تحويل مالي جاهز نحو مستفيد غير موثوق.",
        },
      }),
    );
    return finalizeLinkResult({
      inputType,
      rawInput: trimmed,
      extractedUrl: null,
      normalizedDomain: null,
      qrPayloadType: "payment",
      score,
      clues,
      segments: [{ text: trimmed, risk: "DANGEROUS" }],
      locale,
      officialUrl,
    });
  }

  if (lower.startsWith("smsto:") || lower.startsWith("sms:")) {
    score = 86;
    clues.push(
      copyClue("qr_smsto", "DANGEROUS", locale, {
        fr: {
          label: "SMS pré-rempli à risque",
          explanation:
            "Ce QR code prépare l'envoi d'un SMS (souvent avec un code confidentiel) vers un numéro inconnu.",
        },
        en: {
          label: "Risky pre-filled SMS QR",
          explanation:
            "This QR code prepares an outgoing SMS (often carrying a secret code) to an unknown number.",
        },
        ar: {
          label: "رسالة SMS جاهزة خطيرة",
          explanation:
            "يجهز هذا الرمز إرسال رسالة SMS (غالباً تتضمن رمزاً سرياً) إلى رقم مجهول.",
        },
      }),
    );
    return finalizeLinkResult({
      inputType,
      rawInput: trimmed,
      extractedUrl: null,
      normalizedDomain: null,
      qrPayloadType: "smsto",
      score,
      clues,
      segments: [{ text: trimmed, risk: "DANGEROUS" }],
      locale,
      officialUrl,
    });
  }

  if (lower.startsWith("tel:")) {
    score = 74;
    clues.push(
      copyClue("qr_tel", "DANGEROUS", locale, {
        fr: {
          label: "Appel automatique vers numéro non vérifié",
          explanation:
            "Un QR code ne doit pas lancer un appel vers un faux support client. Utilisez uniquement les canaux officiels.",
        },
        en: {
          label: "Auto-dial to unverified phone number",
          explanation:
            "Do not call support numbers triggered by a poster or QR code. Always use official channels.",
        },
        ar: {
          label: "اتصال تلقائي برقم غير موثوق",
          explanation:
            "لا تتصل بأرقام الدعم عبر رموز QR مجهولة. استخدم فقط القنوات الرسمية للبنك.",
        },
      }),
    );
    return finalizeLinkResult({
      inputType,
      rawInput: trimmed,
      extractedUrl: null,
      normalizedDomain: null,
      qrPayloadType: "tel",
      score,
      clues,
      segments: [{ text: trimmed, risk: "DANGEROUS" }],
      locale,
      officialUrl,
    });
  }

  if (lower.startsWith("mailto:")) {
    score = 42;
    clues.push(
      copyClue("qr_mailto", "SUSPICIOUS", locale, {
        fr: {
          label: "E-mail pré-rempli externe",
          explanation:
            "Vérifiez l'adresse du destinataire avant d'envoyer des informations personnelles.",
        },
        en: {
          label: "Pre-filled external email action",
          explanation:
            "Verify the recipient address carefully before sending personal details.",
        },
        ar: {
          label: "رسالة بريد إلكتروني خارجية جاهزة",
          explanation:
            "تحقق من عنوان المستلم قبل إرسال أي بيانات شخصية.",
        },
      }),
    );
    return finalizeLinkResult({
      inputType,
      rawInput: trimmed,
      extractedUrl: null,
      normalizedDomain: null,
      qrPayloadType: "mailto",
      score,
      clues,
      segments: [{ text: trimmed, risk: "SUSPICIOUS" }],
      locale,
      officialUrl,
    });
  }

  // --- URL Extraction & Lexical Inspection ---
  const extractedUrls = extractUrlsFromText(trimmed);
  const candidateUrl =
    extractedUrls[0] ??
    (/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(trimmed)
      ? `https://${trimmed}`
      : null);

  if (!candidateUrl) {
    const textScore = heuristicPreScore(
      [trimmed, contextText].filter(Boolean).join(" "),
      "URL",
    );
    score = Math.max(score, textScore.riskScore);
    for (const sig of textScore.signals) {
      clues.push({
        id: sig.id,
        severity: scoreToUnifiedLevel(textScore.riskScore),
        label: sig.id.replace(/_/g, " "),
        explanation: sig.matches.join(", "),
      });
    }
    return finalizeLinkResult({
      inputType,
      rawInput: trimmed,
      extractedUrl: null,
      normalizedDomain: null,
      qrPayloadType: inputType === "qr" ? "text" : null,
      score,
      clues,
      segments: [{ text: trimmed, risk: scoreToUnifiedLevel(score) }],
      locale,
      officialUrl,
    });
  }

  let parsedUrl: URL | null = null;
  try {
    parsedUrl = new URL(candidateUrl);
  } catch {
    score = 55;
    clues.push(
      copyClue("malformed_url", "SUSPICIOUS", locale, {
        fr: {
          label: "Format d'URL inhabituel ou malformé",
          explanation:
            "Ce lien ne suit pas une structure standard et doit être vérifié.",
        },
        en: {
          label: "Malformed or unusual URL syntax",
          explanation:
            "This link uses a non-standard format and should not be trusted blindly.",
        },
        ar: {
          label: "تنسيق رابط غير معتاد أو مشوه",
          explanation:
            "هذا الرابط لا يتبع بنية قياسية ويجب عدم الوثوق به.",
        },
      }),
    );
    return finalizeLinkResult({
      inputType,
      rawInput: trimmed,
      extractedUrl: candidateUrl,
      normalizedDomain: null,
      qrPayloadType: inputType === "qr" ? "url" : null,
      score,
      clues,
      segments: [{ text: candidateUrl, risk: "SUSPICIOUS" }],
      locale,
      officialUrl,
    });
  }

  const hostname = parsedUrl.hostname.toLowerCase();
  const protocol = parsedUrl.protocol.toLowerCase();
  const hasUserinfoAt = Boolean(parsedUrl.username || parsedUrl.password);
  const fullPathAndQuery = `${parsedUrl.pathname}${parsedUrl.search}`.toLowerCase();
  const tld = hostname.split(".").pop() ?? "";
  const hostLabels = hostname.split(".").filter(Boolean);
  const allowlisted = isAllowlistedDomain(hostname, allowlist) && !hasUserinfoAt;

  let hostRisk: UnifiedRiskLevel = "SAFE";
  let schemeRisk: UnifiedRiskLevel = "SAFE";
  let pathRisk: UnifiedRiskLevel = "SAFE";

  // 1. Official allowlist fast-path (when clean HTTPS and no @ trick)
  if (allowlisted && protocol === "https:") {
    score = 5;
  } else {
    // 2. @ userinfo trick
    if (hasUserinfoAt) {
      score += 75;
      hostRisk = "DANGEROUS";
      clues.push(
        copyClue("at_trick", "DANGEROUS", locale, {
          fr: {
            label: "Ruse avec « @ » dans l'adresse",
            explanation:
              "Tout ce qui précède « @ » sert d'appât ; le navigateur vous envoie vers le domaine réel après « @ ».",
          },
          en: {
            label: "Deceptive '@' userinfo redirect",
            explanation:
              "Everything before '@' is ignored as a decoy; your browser actually connects to the domain after '@'.",
          },
          ar: {
            label: "خدعة الرمز «@» في الرابط",
            explanation:
              "ما قبل الرمز «@» مجرد تمويه؛ المتصفح يوجهك فعلياً إلى النطاق الموجود بعد «@».",
          },
        }),
      );
    }

    // 3. Raw IP host
    if (isIpHost(hostname)) {
      score += 65;
      hostRisk = "DANGEROUS";
      clues.push(
        copyClue("ip_host", "DANGEROUS", locale, {
          fr: {
            label: "Adresse IP directe au lieu d'un nom de domaine",
            explanation:
              "Une banque légitime n'utilise jamais une adresse IP brute pour son portail client.",
          },
          en: {
            label: "Raw IP address host",
            explanation:
              "Legitimate banks never host client login portals on a bare IP address.",
          },
          ar: {
            label: "عنوان IP مباشر بدل اسم نطاق",
            explanation:
              "لا تستخدم البنوك الرسمية عناوين IP مباشرة لبوابات الزبائن.",
          },
        }),
      );
    }

    // 4. Punycode homoglyph
    if (hostname.includes("xn--")) {
      score += 72;
      hostRisk = "DANGEROUS";
      clues.push(
        copyClue("punycode", "DANGEROUS", locale, {
          fr: {
            label: "Domaine Punycode (homoglyphe)",
            explanation:
              "Le préfixe « xn-- » peut masquer des caractères imitant visuellement le nom d'une banque.",
          },
          en: {
            label: "Punycode homoglyph domain",
            explanation:
              "The 'xn--' prefix can disguise lookalike Unicode characters imitating a bank name.",
          },
          ar: {
            label: "نطاق خداع بصري Punycode",
            explanation:
              "البادئة «xn--» قد تُخفي أحرفاً مشابهة بصرياً لاسم البنك.",
          },
        }),
      );
    }

    // 5. Lookalike / typosquatting
    if (!allowlisted && hasLookalikeLabel(hostname)) {
      score += 65;
      hostRisk = "DANGEROUS";
      clues.push(
        copyClue("lookalike", "DANGEROUS", locale, {
          fr: {
            label: "Nom de domaine sosie (typosquatting)",
            explanation:
              "Le nom du site ressemble volontairement à celui d'une banque (lettre remplacée ou chiffre « 0 »).",
          },
          en: {
            label: "Lookalike typosquatted domain",
            explanation:
              "The domain intentionally mimics a bank name using swapped letters or digits.",
          },
          ar: {
            label: "نطاق منتحل مشابه لاسم البنك",
            explanation:
              "اسم النطاق يقلد اسم بنك عبر استبدال أحرف أو أرقام لخداعك.",
          },
        }),
      );
    }

    // 6. Brand + urgency/credential stuffing on non-allowlisted host
    const hostHasBrand = PROTECTED_BRAND_WORDS.some((b) => hostname.includes(b));
    const hostOrPathHasAction = ACTION_OR_LURE_WORDS.some(
      (w) => hostname.includes(w) || parsedUrl.pathname.toLowerCase().includes(w),
    );
    if (!allowlisted && hostHasBrand && hostOrPathHasAction) {
      score += 46;
      hostRisk = hostRisk === "DANGEROUS" ? "DANGEROUS" : "SUSPICIOUS";
      clues.push(
        copyClue("brand_stuffing", "DANGEROUS", locale, {
          fr: {
            label: "Usurpation de marque + mots d'alerte",
            explanation:
              "Le domaine combine un nom bancaire/administratif avec des termes d'urgence ou de déblocage.",
          },
          en: {
            label: "Brand + urgency keyword stuffing",
            explanation:
              "This unverified domain combines a bank or agency name with security/unlock keywords.",
          },
          ar: {
            label: "استغلال اسم مؤسسة مع كلمات استعجال",
            explanation:
              "يجمع النطاق غير الموثوق بين اسم جهة رسمية وكلمات مثل تأكيد أو فك الحظر.",
          },
        }),
      );
    }

    // 7. Known shortener
    if (SHORTENER_HOSTS.has(hostname)) {
      score += 42;
      if (hostRisk === "SAFE") hostRisk = "SUSPICIOUS";
      clues.push(
        copyClue("shortener", "SUSPICIOUS", locale, {
          fr: {
            label: "Lien raccourci masquant la destination",
            explanation:
              "Un lien raccourci empêche de voir le vrai site avant de cliquer.",
          },
          en: {
            label: "Shortened URL hiding destination",
            explanation:
              "A URL shortener hides the real destination domain before you click.",
          },
          ar: {
            label: "رابط مختصر يخفي الوجهة الحقيقية",
            explanation:
              "الرابط المختصر يمنعك من معرفة الموقع الحقيقي قبل النقر.",
          },
        }),
      );
    }

    // 8. Suspicious TLD
    if (SUSPICIOUS_TLDS.has(tld)) {
      score += 42;
      if (hostRisk === "SAFE") hostRisk = "SUSPICIOUS";
      clues.push(
        copyClue("suspicious_tld", "SUSPICIOUS", locale, {
          fr: {
            label: `Extension de domaine à risque (.${tld})`,
            explanation:
              "Les domaines jetables peu courants sont fréquemment utilisés dans les campagnes de phishing.",
          },
          en: {
            label: `Uncommon high-risk TLD (.${tld})`,
            explanation:
              "Disposable domain extensions like this are heavily used in phishing campaigns.",
          },
          ar: {
            label: `امتداد نطاق مشبوه (.${tld})`,
            explanation:
              "تُستخدم هذه الامتدادات غير المعتادة بكثرة في حملات التصيد الاحتيالي.",
          },
        }),
      );
    }

    // 9. No HTTPS
    if (protocol === "http:") {
      score += 38;
      schemeRisk = "SUSPICIOUS";
      clues.push(
        copyClue("no_https", "SUSPICIOUS", locale, {
          fr: {
            label: "Connexion HTTP non chiffrée",
            explanation:
              "Absence de HTTPS : aucune garantie d'identité ni de confidentialité sur ce lien.",
          },
          en: {
            label: "Unencrypted HTTP connection",
            explanation:
              "Missing HTTPS means data and identity are not encrypted or verified.",
          },
          ar: {
            label: "اتصال HTTP غير مشفر",
            explanation:
              "غياب HTTPS يعني أن الاتصال غير مشفر وغير موثوق.",
          },
        }),
      );
    }

    // 10. Excessive subdomains (or official name placed inside subdomain)
    if (
      hostLabels.length >= 5 ||
      (hostLabels.length >= 4 && !allowlisted)
    ) {
      score += 40;
      if (hostRisk === "SAFE") hostRisk = "SUSPICIOUS";
      clues.push(
        copyClue("excessive_subdomains", "SUSPICIOUS", locale, {
          fr: {
            label: "Sous-domaines multiples trompeurs",
            explanation:
              "Plusieurs sous-domaines imbriqués masquent le vrai propriétaire situé tout à droite.",
          },
          en: {
            label: "Multiple deceptive subdomains",
            explanation:
              "Stacked subdomains try to hide the real owner domain at the right end.",
          },
          ar: {
            label: "نطاقات فرعية متعددة مضللة",
            explanation:
              "تُستخدم النطاقات الفرعية المتعددة لإخفاء المالك الحقيقي في نهاية العنوان.",
          },
        }),
      );
    }

    // 11. Sensitive credential lure in path/query
    if (SENSITIVE_PATH_REGEX.test(fullPathAndQuery)) {
      score += 35;
      pathRisk = "DANGEROUS";
      clues.push(
        copyClue("credential_path", "DANGEROUS", locale, {
          fr: {
            label: "Chemin demandant OTP, PIN, CVV ou carte",
            explanation:
              "L'adresse mentionne directement un code secret, un déblocage ou des données bancaires.",
          },
          en: {
            label: "Path targeting OTP, PIN, CVV, or card data",
            explanation:
              "The URL path explicitly references secret codes, card unlocking, or banking credentials.",
          },
          ar: {
            label: "مسار يستهدف OTP أو الرمز السري أو البطاقة",
            explanation:
              "يشير مسار الرابط مباشرة إلى رمز التحقق أو فك حظر البطاقة.",
          },
        }),
      );
    }

    // 12. Long or obfuscated query string / open redirect
    const queryLen = parsedUrl.search.length;
    const paramCount = Array.from(parsedUrl.searchParams.keys()).length;
    const hasRedirectParam = /redirect=https?:\/\//i.test(parsedUrl.search);
    if (queryLen > 70 || paramCount >= 4 || hasRedirectParam) {
      score += 40;
      if (pathRisk === "SAFE") pathRisk = "SUSPICIOUS";
      clues.push(
        copyClue("obfuscated_query", "SUSPICIOUS", locale, {
          fr: {
            label: "Paramètres longs, opaques ou redirection",
            explanation:
              "Des paramètres complexes ou une redirection externe peuvent masquer une page frauduleuse.",
          },
          en: {
            label: "Long obfuscated query or external redirect",
            explanation:
              "Long tracking tokens or external redirect parameters often mask phishing pages.",
          },
          ar: {
            label: "معاملات طويلة أو إعادة توجيه خارجية",
            explanation:
              "المعاملات المعقدة أو إعادة التوجيه الخارجية قد تخفي صفحة تصيد.",
          },
        }),
      );
    }

    // 13. Non-standard port
    if (parsedUrl.port && parsedUrl.port !== "443" && parsedUrl.port !== "80") {
      score += 18;
      if (hostRisk === "SAFE") hostRisk = "SUSPICIOUS";
    }

    // 14. Context text urgency / OTP pressure
    const combinedContext = [
      contextText,
      extractedUrls.length > 0 && trimmed !== candidateUrl ? trimmed : "",
    ]
      .filter(Boolean)
      .join(" ");
    if (combinedContext.length >= 4) {
      const textSignals = heuristicPreScore(combinedContext, "SMS");
      if (textSignals.signals.length > 0) {
        score += Math.min(44, textSignals.riskScore);
        clues.push(
          copyClue("context_urgency", "DANGEROUS", locale, {
            fr: {
              label: "Message d'accompagnement urgent ou menaçant",
              explanation:
                "Le texte qui accompagne le lien crée une pression d'urgence ou réclame des données sensibles.",
            },
            en: {
              label: "Urgent or threatening surrounding message",
              explanation:
                "The accompanying message creates urgency or demands secret banking information.",
            },
            ar: {
              label: "نص مرافق يحمل تهديداً أو استعجالاً",
              explanation:
                "النص المصاحب للرابط يمارس ضغطاً أو يطلب بيانات بنكية سرية.",
            },
          }),
        );
      }
    }
  }

  const boundedScore = Math.min(99, Math.max(0, score));
  const finalLevel = scoreToUnifiedLevel(boundedScore);
  if (finalLevel === "DANGEROUS" && hostRisk === "SAFE" && pathRisk === "SAFE") {
    hostRisk = "DANGEROUS";
  }

  const segments: LinkSegment[] = [
    { text: `${parsedUrl.protocol}//`, risk: schemeRisk },
  ];
  if (hasUserinfoAt) {
    segments.push({
      text: `${parsedUrl.username}${parsedUrl.password ? `:${parsedUrl.password}` : ""}@`,
      risk: "DANGEROUS",
    });
  }
  segments.push({
    text: `${parsedUrl.hostname}${parsedUrl.port ? `:${parsedUrl.port}` : ""}`,
    risk: hostRisk,
  });
  if (parsedUrl.pathname && parsedUrl.pathname !== "/") {
    segments.push({ text: parsedUrl.pathname, risk: pathRisk });
  }
  if (parsedUrl.search) {
    segments.push({ text: parsedUrl.search, risk: pathRisk });
  }

  return finalizeLinkResult({
    inputType,
    rawInput: trimmed,
    extractedUrl: candidateUrl,
    normalizedDomain: hostname,
    qrPayloadType: inputType === "qr" ? "url" : null,
    score: boundedScore,
    clues,
    segments,
    locale,
    officialUrl,
  });
}

function finalizeLinkResult(params: {
  inputType: LinkInputType;
  rawInput: string;
  extractedUrl: string | null;
  normalizedDomain: string | null;
  qrPayloadType: string | null;
  score: number;
  clues: LinkClue[];
  segments: LinkSegment[];
  locale: AiLocale;
  officialUrl: string;
}): LinkAnalysisResult {
  const riskLevel = scoreToUnifiedLevel(params.score);
  const { locale, officialUrl } = params;

  const summaryByLevel: Record<UnifiedRiskLevel, Record<AiLocale, string>> = {
    SAFE: {
      fr: "Aucun signal d'alerte détecté lors de l'analyse statique de ce lien.",
      en: "No warning signals detected during static inspection of this link.",
      ar: "لم يتم رصد أي مؤشر خطر أثناء الفحص الثابت لهذا الرابط.",
    },
    SUSPICIOUS: {
      fr: "Ce lien ou QR code présente des éléments inhabituels : vérifiez son origine avant d'ouvrir.",
      en: "This link or QR payload shows unusual signs: verify its source before opening.",
      ar: "يحتوي هذا الرابط أو الرمز على مؤشرات غير معتادة: تحقق من مصدره قبل الفتح.",
    },
    DANGEROUS: {
      fr: "Lien dangereux détecté : ne cliquez pas ! Plusieurs indices correspondent à une tentative d'hameçonnage.",
      en: "Dangerous link detected: do not click! Multiple clues match a phishing attempt.",
      ar: "رابط خطير: لا تنقر عليه! توجد مؤشرات واضحة على محاولة تصيد احتيالي.",
    },
  };

  const reflexByLocale: Record<AiLocale, LinkAnalysisResult["recommendedReflex"]> =
    {
      fr: [
        {
          phase: "STOP",
          action:
            riskLevel === "SAFE"
              ? "Restez attentif : vérifiez que vous attendiez bien ce lien."
              : "N'ouvrez pas ce lien et n'entrez aucune information.",
        },
        {
          phase: "VERIFY",
          action:
            "Accédez directement à votre application officielle ou saisissez vous-même l'adresse officielle.",
        },
        {
          phase: "REPORT",
          action:
            "Signalez ce lien suspect dans Vigilance IA pour protéger les autres clients.",
        },
      ],
      en: [
        {
          phase: "STOP",
          action:
            riskLevel === "SAFE"
              ? "Stay mindful: confirm you actually expected this link."
              : "Do not open this link or submit any personal details.",
        },
        {
          phase: "VERIFY",
          action:
            "Open your official banking app directly or type the official address yourself.",
        },
        {
          phase: "REPORT",
          action:
            "Report this suspicious link inside Vigilance IA to help protect other customers.",
        },
      ],
      ar: [
        {
          phase: "STOP",
          action:
            riskLevel === "SAFE"
              ? "ابقَ يقظاً وتأكد من أنك كنت تتوقع هذه الرسالة."
              : "لا تفتح هذا الرابط ولا تدخل أي بيانات شخصية.",
        },
        {
          phase: "VERIFY",
          action:
            "افتح تطبيقك البنكي الرسمي مباشرة أو اكتب العنوان الرسمي بنفسك.",
        },
        {
          phase: "REPORT",
          action:
            "أبلغ عن هذا الرابط المشبوه داخل Vigilance IA لحماية باقي الزبائن.",
        },
      ],
    };

  const doNotByLocale: Record<AiLocale, string[]> = {
    fr: [
      "Ne saisissez jamais votre code OTP, PIN ou numéro de carte depuis un lien reçu.",
      "Ne vous fiez pas uniquement à l'aspect visuel d'une page après un clic.",
    ],
    en: [
      "Never enter an OTP code, PIN, or card number from a received link.",
      "Never judge a page trustworthy based only on its visual design.",
    ],
    ar: [
      "لا تدخل أبداً رمز OTP أو الرقم السري أو رقم البطاقة عبر رابط مستلم.",
      "لا تحكم على أمان الصفحة من مظهرها فقط.",
    ],
  };

  const reportToByLocale: Record<AiLocale, string> = {
    fr: `Signalez dans Vigilance IA et contactez la banque via ${officialUrl}`,
    en: `Report in Vigilance IA and contact the bank via ${officialUrl}`,
    ar: `أبلغ عبر Vigilance IA وتواصل مع البنك عبر ${officialUrl}`,
  };

  return {
    inputType: params.inputType,
    normalizedDomain: params.normalizedDomain,
    extractedUrl: params.extractedUrl,
    qrPayloadType: params.qrPayloadType,
    riskScore: params.score,
    riskLevel,
    summary: summaryByLevel[riskLevel][locale],
    clues: params.clues,
    segments: params.segments,
    recommendedReflex: reflexByLocale[locale],
    doNot: doNotByLocale[locale],
    reportTo: reportToByLocale[locale],
    staticOnly: true,
    language: locale,
  };
}
