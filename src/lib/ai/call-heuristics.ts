import { scoreToUnifiedLevel } from "@/lib/ai/link-heuristics";
import { getOfficialBankContactUrl } from "@/lib/ai/prompts";
import type {
  AiLocale,
  AiScamType,
  CallAnalysisResult,
  LinkClue,
  UnifiedRiskLevel,
} from "@/lib/ai/schemas";

interface CallRule {
  id: string;
  weight: number;
  severity: UnifiedRiskLevel;
  pattern: RegExp;
  copy: Record<AiLocale, { label: string; explanation: string }>;
}

const CALL_SELF_PROTECTIVE_REGEX =
  /(ne\s+demandons\s+jamais\s+de\s+code|never\s+ask\s+for\s+otp|لا\s+نطلب\s+أبداً\s+رمز|aucun\s+code\s+ni\s+paiement|no\s+code\s+or\s+payment|لا\s+يُطلب\s+أي\s+رمز|without\s+asking\s+for\s+anything)/iu;

const CALL_RULES: CallRule[] = [
  {
    id: "otp_or_pin_ask",
    weight: 55,
    severity: "DANGEROUS",
    pattern:
      /(dictez|lisez-moi|donnez(?:-moi)?|tapez|saisissez|validez|confirmez|envoyez|read\s+me|share|tell\s+me|enter|confirm|أملِ|أعطني|زودنا|أدخل).{0,45}(code|otp|sms|pin|cvv|mot\s*de\s*passe|confidentiel|الرقم\s*السري|رمزك\s*السري|رمز|كود)|code\s*(?:otp|sms|de\s*confirmation|de\s*sécurité|confidentiel|reçu\s*par\s*sms)|cvv/iu,
    copy: {
      fr: {
        label: "Demande de code OTP, PIN ou CVV",
        explanation:
          "La banque ne vous demandera jamais votre code confidentiel ou SMS par téléphone.",
      },
      en: {
        label: "Request for OTP, PIN, or CVV code",
        explanation:
          "Your bank will never ask you for an SMS code, PIN, or CVV over a phone call.",
      },
      ar: {
        label: "طلب رمز OTP أو الرقم السري أو CVV",
        explanation:
          "لن يطلب البنك منك أبداً رمز التحقق أو الرقم السري عبر الهاتف.",
      },
    },
  },
  {
    id: "remote_access_tool",
    weight: 72,
    severity: "DANGEROUS",
    pattern:
      /(contrôle\s*à\s*distance|prise\s*en\s*main\s*à\s*distance|anydesk|teamviewer|remote\s*desktop|remote\s*access|partage\s*d'écran|sharing\s*screen|التحكم\s*عن\s*بُعد|مشاركة\s*الشاشة)/iu,
    copy: {
      fr: {
        label: "Demande de contrôle à distance",
        explanation:
          "Installer une application d'accès à distance permet au fraudeur d'agir à votre place.",
      },
      en: {
        label: "Remote-access software request",
        explanation:
          "Remote desktop tools let a caller watch your screen and execute fraudulent actions.",
      },
      ar: {
        label: "طلب تثبيت تطبيق للتحكم عن بُعد",
        explanation:
          "يسمح تطبيق التحكم عن بُعد للمحتال برؤية شاشتك وتنفيذ عمليات مكانك.",
      },
    },
  },
  {
    id: "safe_account_transfer",
    weight: 60,
    severity: "DANGEROUS",
    pattern:
      /(compte\s*(?:de\s*)?sauvegarde|rib\s*temporaire|safe\s*account|safeguard\s*iban|virement\s*(?:vers|de\s*frais)|validez\s*le\s*virement|الحساب\s*الاحتياطي|حساب\s*آمن|أرسل\s*\d+)/iu,
    copy: {
      fr: {
        label: "Incitation à transférer vers un « compte de sauvegarde »",
        explanation:
          "Une banque ne demande jamais de déplacer votre argent vers un RIB temporaire.",
      },
      en: {
        label: "Push to transfer to a 'safe account'",
        explanation:
          "A real bank never instructs you to move funds into a temporary safeguard IBAN.",
      },
      ar: {
        label: "دعوة للتحويل إلى «حساب حماية مؤقت»",
        explanation:
          "لا يطلب البنك أبداً تحويل أموالك إلى حساب احتياطي مؤقت.",
      },
    },
  },
  {
    id: "card_harvest_refund",
    weight: 62,
    severity: "DANGEROUS",
    pattern:
      /(16\s*chiffres|numéro\s*de\s*(?:votre\s*)?carte|16-digit\s*card|expiry\s*date|الأرقام\s*الـ\s*16|تاريخ\s*الانتهاء).{0,60}(remboursement|refund|cvv|استرداد)/iu,
    copy: {
      fr: {
        label: "Collecte de numéro de carte sous prétexte de remboursement",
        explanation:
          "Il n'est jamais nécessaire de donner votre carte ou votre CVV pour recevoir de l'argent.",
      },
      en: {
        label: "Card number harvesting under refund pretext",
        explanation:
          "You never need to read your 16-digit card number or CVV to receive a refund.",
      },
      ar: {
        label: "طلب بيانات البطاقة بحجة استرداد مالي",
        explanation:
          "لا تحتاج أبداً لإعطاء رقم بطاقتك أو CVV لاستلام أي مبلغ.",
      },
    },
  },
  {
    id: "cutoff_or_hack_threat",
    weight: 30,
    severity: "DANGEROUS",
    pattern:
      /(ligne\s*va\s*être\s*coupée|pirates|moins\s*de\s*deux\s*minutes|dans\s*10\s*minutes|shut\s*down|hackers|under\s*two\s*minutes|فوراً|أقل\s*من\s*دقيقتين|قراصنة|قطع\s*خطك)/iu,
    copy: {
      fr: {
        label: "Menace immédiate et pression temporelle",
        explanation:
          "Les escrocs créent un sentiment de panique pour bloquer votre esprit critique.",
      },
      en: {
        label: "Panic and tight countdown pressure",
        explanation:
          "Callers create artificial panic so you act before verifying.",
      },
      ar: {
        label: "تخويف وضغط زمني شديد",
        explanation:
          "يفتعل المحتال حالة ذعر لمنعك من التحقق بهدوء.",
      },
    },
  },
  {
    id: "secrecy_instruction",
    weight: 32,
    severity: "DANGEROUS",
    pattern:
      /(gardez\s*cet\s*appel\s*confidentiel|sans\s*en\s*parler|ne\s*dites\s*à\s*personne|keep\s*this\s*call\s*confidential|without\s*telling|دون\s*إخبار|أبقِ\s*هذه\s*المكالمة\s*سرية)/iu,
    copy: {
      fr: {
        label: "Consigne de garder l'appel secret",
        explanation:
          "Un conseiller bancaire ne vous demandera jamais de cacher une opération à votre agence ou famille.",
      },
      en: {
        label: "Instruction to keep the call secret",
        explanation:
          "A legitimate advisor never tells you to hide a call from your branch or family.",
      },
      ar: {
        label: "طلب إبقاء المكالمة سرية",
        explanation:
          "لا يطلب المستشار الحقيقي أبداً إخفاء المكالمة عن وكالتك أو عائلتك.",
      },
    },
  },
  {
    id: "unverified_pii_or_callback",
    weight: 42,
    severity: "SUSPICIOUS",
    pattern:
      /(confirmer\s*votre\s*adresse|date\s*de\s*naissance|rappeler\s*sur\s*ce\s*numéro|règlement\s*en\s*ligne|lien\s*sms|confirm\s*your\s*home\s*address|call\s*me\s*back\s*on\s*this\s*number|sms\s*link|تأكيد\s*عنوانك|تاريخ\s*ميلادك|الاتصال\s*بي\s*على\s*هذا\s*الرقم|رابط\s*sms)/iu,
    copy: {
      fr: {
        label: "Collecte de données ou rappel hors canal officiel",
        explanation:
          "Ne confirmez jamais vos données personnelles et ne rappelez pas un numéro dicté par un inconnu.",
      },
      en: {
        label: "Unverified data check or non-official callback",
        explanation:
          "Never confirm personal identity details or call back an unverified number.",
      },
      ar: {
        label: "جمع بيانات شخصية أو طلب اتصال برقم غير رسمي",
        explanation:
          "لا تؤكد بياناتك الشخصية ولا تتصل بأرقام يمليها عليك متصل مجهول.",
      },
    },
  },
];

export interface CallChunkAssessment {
  matchedClues: LinkClue[];
  riskDelta: number;
  criticalOverlay: boolean;
}

/**
 * Deterministic per-line evaluation used during playback in Gardien de l'appel
 * (zero AI calls per line so playback stays instant and smooth).
 */
export function analyzeCallChunk(
  lineText: string,
  locale: AiLocale = "fr",
): CallChunkAssessment {
  const trimmed = lineText.trim();
  if (!trimmed || CALL_SELF_PROTECTIVE_REGEX.test(trimmed)) {
    return { matchedClues: [], riskDelta: 0, criticalOverlay: false };
  }

  const matchedClues: LinkClue[] = [];
  let riskDelta = 0;
  let criticalOverlay = false;

  for (const rule of CALL_RULES) {
    if (rule.pattern.test(trimmed)) {
      matchedClues.push({
        id: rule.id,
        severity: rule.severity,
        label: rule.copy[locale].label,
        explanation: rule.copy[locale].explanation,
      });
      riskDelta += rule.weight;
      if (rule.severity === "DANGEROUS") {
        criticalOverlay = true;
      }
    }
  }

  return {
    matchedClues,
    riskDelta: Math.min(95, riskDelta),
    criticalOverlay,
  };
}

export function buildHeuristicCallResult(
  redactedTranscript: string,
  locale: AiLocale,
): CallAnalysisResult {
  const trimmed = redactedTranscript.trim();
  const officialUrl = getOfficialBankContactUrl();

  if (!trimmed) {
    return buildFinalCallResult(5, [], "legitimate", locale, officialUrl);
  }

  const lines = trimmed.split(/\n+/).filter((l) => l.trim().length > 0);
  const clueMap = new Map<string, LinkClue>();
  let score = 6;

  for (const line of lines) {
    if (CALL_SELF_PROTECTIVE_REGEX.test(line)) {
      continue;
    }
    for (const rule of CALL_RULES) {
      if (rule.pattern.test(line)) {
        if (!clueMap.has(rule.id)) {
          clueMap.set(rule.id, {
            id: rule.id,
            severity: rule.severity,
            label: rule.copy[locale].label,
            explanation: rule.copy[locale].explanation,
          });
          score += rule.weight;
        }
      }
    }
  }

  // If still score >= 70? Check cross-line combination (e.g. two rules across lines)
  const boundedScore = Math.min(98, score);
  const clues = Array.from(clueMap.values());

  let scamType: AiScamType = "legitimate";
  if (clues.some((c) => c.id === "otp_or_pin_ask")) {
    scamType = "otp_theft";
  } else if (clues.some((c) => c.id === "card_harvest_refund")) {
    scamType = "fake_refund_admin";
  } else if (clues.length > 0) {
    scamType = "vishing_fake_advisor";
  }

  return buildFinalCallResult(boundedScore, clues, scamType, locale, officialUrl);
}

function buildFinalCallResult(
  riskScore: number,
  clues: LinkClue[],
  scamType: AiScamType,
  locale: AiLocale,
  officialUrl: string,
): CallAnalysisResult {
  const riskLevel: UnifiedRiskLevel = scoreToUnifiedLevel(riskScore);

  const summaryByLevel: Record<UnifiedRiskLevel, Record<AiLocale, string>> = {
    SAFE: {
      fr: "Aucun signal d'alerte détecté dans cette transcription (simulation).",
      en: "No scam indicators detected in this call transcript (simulation).",
      ar: "لم تُرصد مؤشرات احتيال في نص هذه المكالمة (محاكاة).",
    },
    SUSPICIOUS: {
      fr: "Appel suspect : certains éléments demandent de raccrocher et de vérifier par le canal officiel.",
      en: "Suspicious call: hang up and double-check through the official banking channel.",
      ar: "مكالمة مشبوهة: يُنصح بإنهاء المكالمة والتحقق عبر القناة الرسمية.",
    },
    DANGEROUS: {
      fr: "Alerte rouge : cet appel demande un code confidentiel, un virement ou un accès à distance.",
      en: "Red alert: this call asks for a confidential code, transfer, or remote access.",
      ar: "تنبيه أحمر: هذه المكالمة تطلب رمزاً سرياً أو تحويلاً أو تحكماً عن بُعد.",
    },
  };

  const whatTheyWantByLevel: Record<
    UnifiedRiskLevel,
    Record<AiLocale, string>
  > = {
    SAFE: {
      fr: "Simple information ou rappel cohérent sans demande sensible.",
      en: "Routine information notice with no sensitive credential request.",
      ar: "إخبار عادي دون طلب أي بيانات أو رموز حساسة.",
    },
    SUSPICIOUS: {
      fr: "Obtenir des données personnelles ou vous orienter hors des canaux officiels.",
      en: "Gather personal details or push you toward an unverified channel.",
      ar: "جمع بيانات شخصية أو توجيهك خارج القنوات الرسمية.",
    },
    DANGEROUS: {
      fr: "Prendre le contrôle de vos validations (OTP, PIN, carte ou accès à distance).",
      en: "Capture your secret codes, card details, or control your banking session.",
      ar: "الاستيلاء على رموز التحقق أو بيانات البطاقة أو التحكم في جلستك البنكية.",
    },
  };

  const reflexByLocale: Record<AiLocale, CallAnalysisResult["recommendedReflex"]> =
    {
      fr: [
        {
          phase: "STOP",
          action:
            riskLevel === "SAFE"
              ? "Restez attentif et ne partagez aucun code même si l'appel paraît rassurant."
              : "Raccrochez calmement : la banque ne vous demandera jamais votre code confidentiel.",
        },
        {
          phase: "VERIFY",
          action:
            "Ouvrez vous-même votre application officielle ou utilisez la page de contact officielle.",
        },
        {
          phase: "REPORT",
          action:
            "Signalez le numéro et le scénario dans Vigilance IA.",
        },
      ],
      en: [
        {
          phase: "STOP",
          action:
            riskLevel === "SAFE"
              ? "Stay alert and never share codes even on calm calls."
              : "Hang up calmly: your bank will never ask for your confidential code.",
        },
        {
          phase: "VERIFY",
          action:
            "Open your official banking app directly or check the official contact page.",
        },
        {
          phase: "REPORT",
          action: "Report the caller and scenario inside Vigilance IA.",
        },
      ],
      ar: [
        {
          phase: "STOP",
          action:
            riskLevel === "SAFE"
              ? "ابقَ يقظاً ولا تشارك أي رمز سري."
              : "أغلق المكالمة بهدوء: لن يطلب البنك منك رمزك السري أبداً.",
        },
        {
          phase: "VERIFY",
          action: "افتح تطبيقك البنكي الرسمي بنفسك أو راجع صفحة التواصل الرسمية.",
        },
        {
          phase: "REPORT",
          action: "أبلغ عن المكالمة داخل Vigilance IA.",
        },
      ],
    };

  const doNotByLocale: Record<AiLocale, string[]> = {
    fr: [
      "Ne dictez jamais un code OTP reçu par SMS.",
      "N'installez jamais une application de prise en main à distance.",
      "Ne transférez jamais d'argent vers un prétendu « compte de sauvegarde ».",
    ],
    en: [
      "Never read an SMS OTP code aloud to a caller.",
      "Never install a remote-access tool requested on a call.",
      "Never move money to a so-called 'safeguard account'.",
    ],
    ar: [
      "لا تملِ أبداً رمز OTP عبر الهاتف.",
      "لا تثبت أي تطبيق للتحكم عن بُعد بناءً على مكالمة.",
      "لا تحول المال إلى أي «حساب حماية» مزعوم.",
    ],
  };

  const reportToByLocale: Record<AiLocale, string> = {
    fr: `Signalez dans Vigilance IA et contactez la banque via ${officialUrl}`,
    en: `Report in Vigilance IA and contact the bank via ${officialUrl}`,
    ar: `أبلغ عبر Vigilance IA وتواصل مع البنك عبر ${officialUrl}`,
  };

  return {
    riskScore,
    riskLevel,
    scamType,
    summary: summaryByLevel[riskLevel][locale],
    whatTheyWant: whatTheyWantByLevel[riskLevel][locale],
    clues,
    recommendedReflex: reflexByLocale[locale],
    doNot: doNotByLocale[locale],
    reportTo: reportToByLocale[locale],
    simulationOnly: true,
    language: locale,
  };
}
