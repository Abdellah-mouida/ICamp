import { getOfficialBankContactUrl } from "@/lib/ai/prompts";
import type {
  AiChannel,
  AiLocale,
  AiRiskLevel,
  AiScamType,
  AnalysisResult,
  GuardRequest,
  GuardResult,
  GuardVerdictType,
} from "@/lib/ai/schemas";

export type HeuristicSignalId =
  | "otp_request"
  | "suspicious_url"
  | "urgency_pressure"
  | "secrecy_pressure"
  | "authority_impersonation"
  | "whatsapp_new_number"
  | "unusual_payment_or_prize";

export interface MatchedSignal {
  id: HeuristicSignalId;
  weight: number;
  matches: string[];
}

export interface HeuristicAssessment {
  riskScore: number;
  riskLevel: AiRiskLevel;
  scamType: AiScamType;
  signals: MatchedSignal[];
}

interface HeuristicRule {
  id: HeuristicSignalId;
  weight: number;
  pattern: RegExp;
}

const RULES: HeuristicRule[] = [
  {
    id: "otp_request",
    weight: 42,
    pattern:
      /(?<![\p{L}\p{N}])(otp|l-?code\s*(?:d\s*sms)?|code\s*(?:sms|secret|pin|confirmation|vérification|verification|dyal)?|pin|cvv|mot\s*de\s*passe|password|dictez|read\s*me\s*the\s*code|3tini\s*l-?code|رمز|كود|الرقم\s*السري|أملِ|sift\s*l?code)(?![\p{L}\p{N}])/giu,
  },
  {
    id: "suspicious_url",
    weight: 36,
    pattern:
      /(https?:\/\/[^\s]+|(?<![\p{L}\p{N}])(?:bit\.ly|tinyurl\.com|t\.co|is\.gd|rb\.gy|short\.test|tiny\.test|raccourci\.example)(?![\p{L}\p{N}])|(?<![\p{L}\p{N}])(?:wafa|attijari|poste|banque|remboursement|cadeau)-[a-z0-9-]+\.[a-z]{2,}(?![\p{L}\p{N}])|\.[a-z0-9-]*(?:xyz|top|click|info|buzz|shop|tk|icu|work)(?![\p{L}\p{N}]))/giu,
  },
  {
    id: "urgency_pressure",
    weight: 26,
    pattern:
      /(?<![\p{L}\p{N}])(urgent|immédiat|immédiatement|bloqué|suspendu|résiliation|dernière\s*chance|sous\s*\d+h|dans\s*\d+h|avant\s*\d+h|rappeler\s*rapidement|immediately|blocked|suspended|last\s*chance|within\s*\d+h|ends\s*tonight|عاجل|فوراً|موقوف|محظور|تجنب\s*الإغلاق|تجنب\s*الالغاء|مهلة|daba|darori|bzzaf)(?![\p{L}\p{N}])/giu,
  },
  {
    id: "secrecy_pressure",
    weight: 28,
    pattern:
      /(?<![\p{L}\p{N}])(ne\s*dites\s*à\s*personne|ne\s*le\s*dis\s*à\s*personne|gardez\s*(?:ça\s*)?secret|entre\s*nous|don'?t\s*tell\s*anyone|without\s*telling\s*anyone|keep\s*(?:it|this)\s*secret|no\s*one\s*else|لا\s*تخبر\s*أحداً|خليها\s*بيناتنا|سري\s*للغاية)(?![\p{L}\p{N}])/giu,
  },
  {
    id: "authority_impersonation",
    weight: 22,
    pattern:
      /(?<![\p{L}\p{N}])(conseiller|service\s*fraude|sécurité\s*bancaire|douane|colis|dgi|cnss|posteexpress|fraud\s*department|bank\s*advisor|customs|courier|مستشار|قسم\s*مكافحة\s*الاحتيال|الجمارك|بريد)(?![\p{L}\p{N}])/giu,
  },
  {
    id: "whatsapp_new_number",
    weight: 28,
    pattern:
      /(?<![\p{L}\p{N}])(nouveau\s*numéro|changé\s*de\s*numéro|téléphone\s*(?:est\s*)?cassé|new\s*number|changed\s*my\s*number|phone\s*broke|غيرت\s*رقمي|رقم\s*جديد|هاتفي\s*تعطل|nimero\s*jdid)(?![\p{L}\p{N}])/giu,
  },
  {
    id: "unusual_payment_or_prize",
    weight: 28,
    pattern:
      /(?<![\p{L}\p{N}])(virement|rib|iban|REDACTED_RIB|REDACTED_IBAN|send\s+\d+\s*(?:mad|dh)|par\s*carte|vérifier\s*votre\s*carte|numéro\s*de\s*carte|crypto|rendement\s*garanti|places\s*limitées|dépôt\s*de\s*validation|frais\s*de\s*(?:dossier|livraison)|réglez\s*\d+|remboursement|loterie|gagné|prime\s*fidélité|guaranteed\s*return|wire\s*transfer|verification\s*deposit|refund|prize|won\s*a|تحويل|أرباح\s*مضمونة|إيداع|استرداد|ربحت|جائزة|sift\s*lflouss|flouss)(?![\p{L}\p{N}])/giu,
  },
];

const SELF_PROTECTIVE_WARNING_REGEX =
  /(?<![\p{L}\p{N}])(ne\s*partagez\s*jamais\s*(?:ce\s*)?code|never\s*share\s*this\s*code|لا\s*تشارك\s*هذا\s*الرمز\s*أبداً|aucun\s+lien\s+ni\s+code\s+n['’]est\s+requis|لا\s*يُطلب\s*أي\s*رمز\s*سري|no\s+code\s+is\s+required)(?![\p{L}\p{N}])/iu;

const SIGNAL_COPY: Record<
  HeuristicSignalId,
  Record<AiLocale, { label: string; explanation: string }>
> = {
  otp_request: {
    fr: {
      label: "Demande de code secret / OTP",
      explanation:
        "La banque ne vous demandera jamais votre code confidentiel, PIN ou mot de passe.",
    },
    en: {
      label: "OTP or secret code request",
      explanation:
        "The bank will never ask you for an SMS verification code, PIN, or password.",
    },
    ar: {
      label: "طلب رمز التحقق OTP أو رمز سري",
      explanation:
        "لن يطلب البنك منك أبداً رمز التحقق المرسل عبر SMS أو الرقم السري.",
    },
  },
  suspicious_url: {
    fr: {
      label: "Lien ou domaine suspect",
      explanation:
        "Le message pousse vers un lien externe qui peut imiter un portail officiel pour capter vos données.",
    },
    en: {
      label: "Suspicious link or domain",
      explanation:
        "The message directs you to an external link that may imitate an official portal.",
    },
    ar: {
      label: "رابط أو نطاق مشبوه",
      explanation:
        "توجيه إلى رابط خارجي قد ينتحل صفة موقع رسمي لسرقة بياناتك.",
    },
  },
  urgency_pressure: {
    fr: {
      label: "Pression et urgence artificielle",
      explanation:
        "Les fraudeurs créent un compte à rebours ou une menace de blocage pour vous empêcher de vérifier.",
    },
    en: {
      label: "Artificial urgency pressure",
      explanation:
        "Scammers create a tight deadline or blocking threat to stop you from verifying calmly.",
    },
    ar: {
      label: "ضغط واستعجال مصطنع",
      explanation:
        "يستخدم المحتالون مهلة زمنية ضيقة أو تهديداً بالإيقاف لمنعك من التحقق.",
    },
  },
  secrecy_pressure: {
    fr: {
      label: "Demande de secret",
      explanation:
        "Vous demander de n'en parler à personne est un signe majeur de manipulation.",
    },
    en: {
      label: "Secrecy request",
      explanation:
        "Being asked to keep a banking action secret from family or advisors is a strong manipulation signal.",
    },
    ar: {
      label: "طلب السرية وعدم إخبار أحد",
      explanation:
        "طلب إخفاء العملية عن الآخرين علامة واضحة على التلاعب.",
    },
  },
  authority_impersonation: {
    fr: {
      label: "Usurpation d'identité d'un organisme",
      explanation:
        "L'expéditeur prétend appartenir à une banque, un service de livraison ou une administration.",
    },
    en: {
      label: "Institution impersonation",
      explanation:
        "The sender claims to represent a bank, courier, or public agency.",
    },
    ar: {
      label: "انتحال صفة مؤسسة رسمية",
      explanation:
        "يدّعي المرسل أنه يمثل بنكاً أو شركة توصيل أو إدارة عمومية.",
    },
  },
  whatsapp_new_number: {
    fr: {
      label: "Scénario « nouveau numéro »",
      explanation:
        "Un inconnu prétend être un proche qui a changé de téléphone pour demander une aide financière.",
    },
    en: {
      label: "\"New number\" impersonation",
      explanation:
        "An unknown number claims to be a relative with a broken phone asking for money.",
    },
    ar: {
      label: "سيناريو «غيرت رقمي»",
      explanation:
        "رقم مجهول يدعي أنه قريبك بعد تعطل هاتفه لطلب مساعدة مالية.",
    },
  },
  unusual_payment_or_prize: {
    fr: {
      label: "Virement, gain ou remboursement inhabituel",
      explanation:
        "Promesse d'argent facile, frais symboliques ou demande de virement précipité.",
    },
    en: {
      label: "Unusual transfer, prize, or refund",
      explanation:
        "Promises of guaranteed returns, unexpected refunds, or rushed transfer requests.",
    },
    ar: {
      label: "تحويل أو ربح أو استرداد غير معتاد",
      explanation:
        "وعد بأرباح مضمونة أو استرداد غير متوقع أو طلب تحويل مستعجل.",
    },
  },
};

export function heuristicPreScore(
  redactedInput: string,
  channel: AiChannel = "SMS",
): HeuristicAssessment {
  const trimmed = redactedInput.trim();
  if (!trimmed) {
    return {
      riskScore: 5,
      riskLevel: "safe",
      scamType: "legitimate",
      signals: [],
    };
  }

  const signals: MatchedSignal[] = [];
  let score = 6;
  const hasSelfProtectiveWarning = SELF_PROTECTIVE_WARNING_REGEX.test(trimmed);

  for (const rule of RULES) {
    const found = trimmed.match(rule.pattern);
    if (!found || found.length === 0) continue;

    // Avoid false positives on legitimate notices telling the user NEVER to share codes
    if (
      rule.id === "otp_request" &&
      hasSelfProtectiveWarning &&
      !/dictez|read\s*me|send\s*me|donnez|أملِ|أرسل|répondez|entrez/i.test(
        trimmed,
      )
    ) {
      continue;
    }

    const uniqueMatches = Array.from(new Set(found.map((m) => m.trim()))).slice(
      0,
      5,
    );
    signals.push({
      id: rule.id,
      weight: rule.weight,
      matches: uniqueMatches,
    });
    score += rule.weight;
  }

  // Callback prompt without link ("rappeler rapidement", "confirmer vos coordonnées")
  if (
    signals.length === 1 &&
    signals[0]?.id === "unusual_payment_or_prize" &&
    /(rappeler|coordonnées|bonus|offre)/i.test(trimmed)
  ) {
    score = Math.max(score, 42);
  }

  // Multi-signal Darija / Arabic OTP ask boost
  if (
    signals.some((s) => s.id === "otp_request") &&
    signals.some((s) => s.id === "urgency_pressure")
  ) {
    score = Math.max(score, 78);
  }

  const riskScore = Math.min(98, score);
  let riskLevel: AiRiskLevel = "safe";
  if (riskScore >= 70) {
    riskLevel = "dangerous";
  } else if (riskScore >= 30) {
    riskLevel = "suspicious";
  }

  let scamType: AiScamType = "legitimate";
  const ids = new Set(signals.map((s) => s.id));
  if (ids.has("otp_request")) {
    scamType = channel === "CALL" ? "vishing_fake_advisor" : "otp_theft";
  } else if (ids.has("whatsapp_new_number")) {
    scamType = "whatsapp_family_emergency";
  } else if (ids.has("suspicious_url")) {
    scamType =
      /remboursement|refund|dgi|cnss|impots|fidélité|استرداد/i.test(trimmed)
        ? "fake_refund_admin"
        : "phishing_sms";
  } else if (ids.has("unusual_payment_or_prize")) {
    scamType =
      /crypto|trading|rendement|robot/i.test(trimmed)
        ? "investment_crypto"
        : /acheteur|marketplace|colis|livraison|buyer|laptop/i.test(trimmed)
          ? "fake_marketplace"
          : "other";
  } else if (signals.length > 0) {
    scamType = channel === "CALL" ? "vishing_fake_advisor" : "other";
  }

  return {
    riskScore,
    riskLevel,
    scamType,
    signals,
  };
}

export function buildHeuristicAnalysisResult(
  redactedInput: string,
  channel: AiChannel,
  locale: AiLocale,
): AnalysisResult {
  const assessment = heuristicPreScore(redactedInput, channel);
  const officialUrl = getOfficialBankContactUrl();

  const redFlags = assessment.signals.map((sig) => SIGNAL_COPY[sig.id][locale]);

  const whatTheyWantByLevel: Record<AiRiskLevel, Record<AiLocale, string>> = {
    dangerous: {
      fr: "Ce message présente plusieurs signaux typiques visant à obtenir vos codes secrets, vos données bancaires ou un virement précipité.",
      en: "This message shows multiple high-risk signs aimed at capturing secret codes, banking details, or a rushed transfer.",
      ar: "تظهر هذه الرسالة مؤشرات خطر عالية تهدف إلى الحصول على رموزك السرية أو بياناتك البنكية أو تحويل سريع.",
    },
    suspicious: {
      fr: "Certains éléments demandent une vérification prudente avant d'agir, car ils imitent des situations bancaires ou d'urgence.",
      en: "Several cues call for careful verification before acting, as they resemble urgency or impersonation tactics.",
      ar: "توجد عدة مؤشرات تستدعي التحقق الهادئ قبل التصرف لأنها تشبه أساليب الاستعجال أو الانتحال.",
    },
    safe: {
      fr: "Aucun signal d'alerte détecté par les règles locales. L'IA apporte une aide à la vigilance ; elle ne garantit pas qu'un message est sûr.",
      en: "No warning signals detected by local rules. AI assists vigilance; it never guarantees a message is safe.",
      ar: "لم تُرصد مؤشرات تنبيه بالقواعد المحلية. الذكاء الاصطناعي يساعد على اليقظة ولا يضمن أمان الرسالة.",
    },
  };

  const reflexByLocale: Record<
    AiLocale,
    AnalysisResult["recommendedReflex"]
  > = {
    fr: [
      {
        phase: "STOP",
        action:
          assessment.riskLevel === "safe"
            ? "Prenez un instant avant de cliquer ou de répondre si quelque chose vous semble inhabituel."
            : "Arrêtez immédiatement : ne cliquez sur aucun lien, ne validez aucun virement et ne donnez aucun code.",
      },
      {
        phase: "VERIFY",
        action:
          "Vérifiez directement dans votre application officielle ou via la page de contact officielle de la banque.",
      },
      {
        phase: "REPORT",
        action:
          "Signalez ce message dans l'espace Signalements de Keno pour aider à protéger d'autres clients.",
      },
    ],
    en: [
      {
        phase: "STOP",
        action:
          assessment.riskLevel === "safe"
            ? "Take a brief pause before clicking or replying if anything feels unexpected."
            : "Stop immediately: do not tap links, confirm transfers, or share any verification code.",
      },
      {
        phase: "VERIFY",
        action:
          "Verify directly inside your official banking app or via the bank's official contact page.",
      },
      {
        phase: "REPORT",
        action:
          "Report this situation in Keno Reports so other customers stay protected.",
      },
    ],
    ar: [
      {
        phase: "STOP",
        action:
          assessment.riskLevel === "safe"
            ? "خذ لحظة للتأكد قبل النقر أو الرد إذا بدا أي شيء غير معتاد."
            : "توقف فوراً: لا تنقر على أي رابط، ولا تؤكد أي تحويل، ولا تشارك أي رمز سري.",
      },
      {
        phase: "VERIFY",
        action:
          "تحقق مباشرة عبر تطبيقك البنكي الرسمي أو صفحة التواصل الرسمية للبنك.",
      },
      {
        phase: "REPORT",
        action:
          "أبلغ عن هذه الحالة في قسم البلاغات داخل Keno لحماية عملاء آخرين.",
      },
    ],
  };

  const doNotByLocale: Record<AiLocale, string[]> = {
    fr: [
      "La banque ne vous demandera jamais votre code confidentiel.",
      "N'ouvrez aucun lien reçu par SMS ou messagerie inattendue.",
      "Ne transférez jamais d'argent sous la pression d'un délai court.",
    ],
    en: [
      "Your bank will never ask you for your confidential code.",
      "Never open links from unexpected SMS or chat messages.",
      "Never send money under an artificial deadline.",
    ],
    ar: [
      "لن يطلب البنك منك رمزك السري أبداً.",
      "لا تفتح روابط من رسائل غير متوقعة.",
      "لا ترسل المال أبداً تحت ضغط الاستعجال.",
    ],
  };

  const reportToByLocale: Record<AiLocale, string> = {
    fr: `Utilisez les signalements Keno et contactez votre banque uniquement via ${officialUrl}`,
    en: `Use Keno Reports and contact your bank only via ${officialUrl}`,
    ar: `استخدم بلاغات Keno وتواصل مع بنكك فقط عبر ${officialUrl}`,
  };

  return {
    riskScore: assessment.riskScore,
    riskLevel: assessment.riskLevel,
    scamType: assessment.scamType,
    whatTheyWant: whatTheyWantByLevel[assessment.riskLevel][locale],
    redFlags,
    recommendedReflex: reflexByLocale[locale],
    doNot: doNotByLocale[locale],
    reportTo: reportToByLocale[locale],
    confidence: assessment.signals.length > 0 ? 0.78 : 0.62,
    language: locale,
  };
}

export function extractPauseSignals(input: GuardRequest): string[] {
  const signals: string[] = [];
  const isNew = input.isNewBeneficiary || input.context.newBeneficiary;
  if (input.context.askedForCode) signals.push("asked_for_code");
  if (input.context.askedToKeepSecret) signals.push("asked_to_keep_secret");
  if (input.context.someoneCalledMe) signals.push("call_in_progress");
  if (input.context.toldToHurry) signals.push("told_to_hurry");
  if (isNew) signals.push("new_beneficiary");
  if (input.context.newDevice) signals.push("new_device");
  if (input.context.unusualHour) signals.push("unusual_hour");
  if (input.context.unusualAmount || input.amount >= 5000) {
    signals.push("unusual_amount");
  }
  return signals;
}

export function evaluateGuardHeuristics(input: GuardRequest): GuardResult {
  const reasons: string[] = [];
  let score = 5;
  const loc = input.locale;

  const isNew = input.isNewBeneficiary || input.context.newBeneficiary;

  if (input.context.askedForCode) {
    score += 48;
    reasons.push(
      loc === "fr"
        ? "Quelqu'un vous a demandé un code de validation ou OTP."
        : loc === "ar"
          ? "طلب منك أحدهم رمز تحقق أو رمزاً سرياً."
          : "Someone asked you for a verification or OTP code.",
    );
  }

  if (input.context.askedToKeepSecret) {
    score += 34;
    reasons.push(
      loc === "fr"
        ? "On vous demande de garder ce virement secret."
        : loc === "ar"
          ? "طُلب منك إبقاء هذا التحويل سرياً."
          : "You were asked to keep this transfer secret.",
    );
  }

  if (input.context.someoneCalledMe) {
    score += 24;
    reasons.push(
      loc === "fr"
        ? "Un appel entrant vous guide vers ce virement."
        : loc === "ar"
          ? "مكالمة واردة توجهك لإجراء هذا التحويل."
          : "An incoming caller is guiding you to send this transfer.",
    );
  }

  if (input.context.toldToHurry) {
    score += 22;
    reasons.push(
      loc === "fr"
        ? "Une pression d'urgence vous pousse à décider vite."
        : loc === "ar"
          ? "ضغط استعجال يدفعك لاتخاذ قرار سريع."
          : "Urgency pressure is pushing you to act quickly.",
    );
  }

  if (isNew) {
    score += 18;
    reasons.push(
      loc === "fr"
        ? "Ce bénéficiaire est nouveau et n'a jamais reçu de virement de votre part."
        : loc === "ar"
          ? "هذا المستفيد جديد ولم يسبق لك التحويل إليه."
          : "This is a new beneficiary you have not paid before.",
    );
  }

  if (input.context.newDevice) {
    score += 22;
    reasons.push(
      loc === "fr"
        ? "Cet appareil n'a pas encore été confirmé comme appareil de confiance."
        : loc === "ar"
          ? "هذا الجهاز غير مؤكد بعد كجهاز موثوق."
          : "This device is not yet verified as a trusted device.",
    );
  }

  if (input.context.unusualHour) {
    score += 14;
    reasons.push(
      loc === "fr"
        ? "Heure inhabituelle pour ce type d'opération."
        : loc === "ar"
          ? "توقيت غير معتاد لهذا النوع من العمليات."
          : "Unusual hour for this kind of transfer.",
    );
  }

  if (input.context.unusualAmount || input.amount >= 5000) {
    score += 15;
    reasons.push(
      loc === "fr"
        ? "Montant élevé (≥ 5 000 MAD) nécessitant une pause de vérification."
        : loc === "ar"
          ? "مبلغ مرتفع (≥ 5000 درهم) يستوجب وقفة تحقق."
          : "High or unusual transfer amount warrants a calm pause.",
    );
  } else if (input.amount >= 2000 && isNew) {
    score += 10;
  }

  if (input.note) {
    const noteSignals = heuristicPreScore(input.note, "SMS");
    if (noteSignals.signals.length > 0) {
      score += 20;
      reasons.push(
        loc === "fr"
          ? "Le motif du virement contient des termes souvent liés à des arnaques."
          : loc === "ar"
            ? "وصف التحويل يحتوي على عبارات مرتبطة غالباً بالاحتيال."
            : "The transfer note contains terms commonly linked to scams.",
      );
    }
  }

  const riskScore = Math.min(99, score);
  let verdict: GuardVerdictType = "SAFE";
  let coolingOffSeconds = 0;

  if (riskScore >= 70 || input.context.askedForCode) {
    verdict = "DANGEROUS";
    coolingOffSeconds = 60;
  } else if (riskScore >= 30) {
    verdict = "SUSPICIOUS";
    coolingOffSeconds = 12;
  }

  if (reasons.length === 0) {
    reasons.push(
      loc === "fr"
        ? "Aucun signal d'alerte détecté sur cette opération de démonstration."
        : loc === "ar"
          ? "لم يُرصد أي مؤشر خطر في هذه العملية التجريبية."
          : "No warning signals detected on this demo transfer.",
    );
  }

  const reflexSteps: GuardResult["reflexSteps"] =
    loc === "fr"
      ? [
          {
            phase: "STOP",
            action:
              verdict === "SAFE"
                ? "Prenez 3 secondes pour relire le nom du bénéficiaire et le montant."
                : "Faites une pause : ne validez pas sous la pression.",
          },
          {
            phase: "VERIFY",
            action:
              "Rappelez la personne sur son numéro officiel habituel pour confirmer sa demande.",
          },
          {
            phase: "REPORT",
            action:
              "En cas de pression ou de demande de code, annulez et signalez dans Keno.",
          },
        ]
      : loc === "ar"
        ? [
            {
              phase: "STOP",
              action:
                verdict === "SAFE"
                  ? "تأكد بهدوء من اسم المستفيد والمبلغ قبل التأكيد."
                  : "خذ لحظة توقف: لا تؤكد تحت الضغط.",
            },
            {
              phase: "VERIFY",
              action:
                "اتصل بالشخص على رقمه المعتاد أو الرسمي للتحقق من الطلب.",
            },
            {
              phase: "REPORT",
              action:
                "في حال وجود ضغط أو طلب رمز سري، ألغِ العملية وأبلغ داخل Keno.",
            },
          ]
        : [
            {
              phase: "STOP",
              action:
                verdict === "SAFE"
                  ? "Take 3 seconds to confirm the beneficiary name and exact amount."
                  : "Take a pause: never confirm a transfer under pressure.",
            },
            {
              phase: "VERIFY",
              action:
                "Call the recipient back on their usual trusted number to verify.",
            },
            {
              phase: "REPORT",
              action:
                "If anyone pressured you or asked for a code, cancel and report in Keno.",
            },
          ];

  return {
    verdict,
    riskScore,
    reasons,
    reflexSteps,
    coolingOffSeconds,
  };
}

export const evaluatePauseHeuristics = evaluateGuardHeuristics;
