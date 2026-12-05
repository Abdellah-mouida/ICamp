export type ScenarioChannel =
  | "SMS"
  | "EMAIL"
  | "LINK"
  | "QR"
  | "CALL"
  | "WHATSAPP";

export interface LocalizedText {
  fr: string;
  en: string;
  ar: string;
}

export interface LocalizedList {
  fr: string[];
  en: string[];
  ar: string[];
}

export interface ScamScenario {
  id: string;
  channel: ScenarioChannel;
  isScam: boolean;
  scamType: string;
  title: LocalizedText;
  content: LocalizedText;
  redFlags: LocalizedList;
  correctReflex: {
    stop: LocalizedText;
    verify: LocalizedText;
    report: LocalizedText;
  };
}

export const ACADEMY_SCENARIOS: ScamScenario[] = [
  {
    id: "fake-advisor-otp-call",
    channel: "CALL",
    isScam: true,
    scamType: "otp_theft",
    title: {
      fr: "Faux conseiller demandant un code OTP",
      en: "Fake bank advisor asking for an OTP",
      ar: "مستشار بنكي مزيف يطلب رمز التحقق OTP",
    },
    content: {
      fr: "« Bonjour, service fraude de la banque. Un virement de 4 500 MAD vient d'être lancé. Dictez-moi le code reçu par SMS pour annuler l'opération tout de suite. »",
      en: "\"Hello, bank fraud department here. A 4,500 MAD transfer just started. Read me the SMS code you just received so I can cancel it right away.\"",
      ar: "« مرحباً، معك قسم مكافحة الاحتيال بالبنك. هناك تحويل بمبلغ 4500 درهم انطلق الآن. أملِ عليّ الرمز الذي وصلك عبر رسالة SMS لإلغاء العملية فوراً. »",
    },
    redFlags: {
      fr: [
        "Demande d'un code OTP par téléphone",
        "Pression d'urgence immédiate",
        "Prétend pouvoir annuler un virement grâce à votre code",
      ],
      en: [
        "Asking for an OTP code over the phone",
        "High urgency to stop you from thinking",
        "Claiming your secret code is needed to cancel a transfer",
      ],
      ar: [
        "طلب رمز التحقق OTP عبر الهاتف",
        "ضغط واستعجال يمنعانك من التفكير",
        "الادعاء بأن الرمز السري مطلوب لإلغاء التحويل",
      ],
    },
    correctReflex: {
      stop: {
        fr: "Raccrochez calmement sans jamais lire le code.",
        en: "Hang up calmly and never read the code aloud.",
        ar: "أغلق المكالمة بهدوء ولا تقرأ الرمز أبداً.",
      },
      verify: {
        fr: "Ouvrez votre application officielle ou contactez la banque via son canal officiel.",
        en: "Open your official banking app or contact the bank through its official channel.",
        ar: "افتح تطبيقك البنكي الرسمي أو تواصل مع البنك عبر قناته الرسمية.",
      },
      report: {
        fr: "Signalez l'appel frauduleux dans Vigilance IA.",
        en: "Report the scam call inside Vigilance IA.",
        ar: "أبلغ عن المكالمة الاحتيالية داخل Vigilance IA.",
      },
    },
  },
  {
    id: "phishing-sms-blocked-card",
    channel: "SMS",
    isScam: true,
    scamType: "phishing_link",
    title: {
      fr: "SMS carte bancaire bloquée",
      en: "Blocked bank card phishing SMS",
      ar: "رسالة SMS حول إيقاف البطاقة البنكية",
    },
    content: {
      fr: "ALERTE BANQUE : Votre compte sera bloqué dans 24h, cliquez sur le lien pour confirmer votre carte : https://banque-dem0-securite.xyz/debloquer",
      en: "BANK ALERT: Your account will be blocked in 24h, click the link to confirm your card: https://banque-dem0-securite.xyz/debloquer",
      ar: "تنبيه بنكي: سيتم تعليق حسابك خلال 24 ساعة، انقر على الرابط لتأكيد بطاقتك: https://banque-dem0-securite.xyz/debloquer",
    },
    redFlags: {
      fr: [
        "Domaine sosie en .xyz (banque-dem0-securite.xyz)",
        "Menace de blocage avec compte à rebours",
        "Demande de saisie d'identifiants via un lien SMS",
      ],
      en: [
        "Lookalike .xyz domain (banque-dem0-securite.xyz)",
        "Threat of closure with a strict countdown",
        "Asks to enter credentials through an SMS link",
      ],
      ar: [
        "نطاق منتحل ينتهي بـ .xyz",
        "تهديد بالإلغاء مع مهلة زمنية قصيرة",
        "طلب إدخال البيانات عبر رابط داخل رسالة SMS",
      ],
    },
    correctReflex: {
      stop: {
        fr: "Ne cliquez pas sur le lien dans le SMS.",
        en: "Do not tap the link inside the SMS.",
        ar: "لا تنقر على الرابط الموجود داخل الرسالة.",
      },
      verify: {
        fr: "Analysez le lien avec Mou3ayin Lien & QR ou vérifiez directement dans l'application officielle.",
        en: "Check the link with Mou3ayin Link & QR or verify inside the official app.",
        ar: "افحص الرابط في Mou3ayin أو تحقق مباشرة داخل التطبيق الرسمي.",
      },
      report: {
        fr: "Signalez le SMS et le lien suspect dans Vigilance IA.",
        en: "Report the SMS and suspicious URL in Vigilance IA.",
        ar: "أبلغ عن الرسالة والرابط المشبوه في Vigilance IA.",
      },
    },
  },
  {
    id: "qr-poster-fake-portal",
    channel: "QR",
    isScam: true,
    scamType: "phishing_link",
    title: {
      fr: "QR code collé renvoyant vers un faux portail",
      en: "Sticker QR code redirecting to a fake portal",
      ar: "رمز QR ملصق يوجه إلى بوابة مزيفة",
    },
    content: {
      fr: "QR scanné sur une borne publique : https://banque-dem0-verif.xyz/debloquer-carte — Demande votre numéro de carte et code PIN.",
      en: "QR scanned on a public kiosk: https://banque-dem0-verif.xyz/debloquer-carte — Asks for your card number and PIN.",
      ar: "رمز QR ممسوح في مكان عام: https://banque-dem0-verif.xyz/debloquer-carte — يطلب رقم بطاقتك والرمز السري.",
    },
    redFlags: {
      fr: [
        "Domaine non officiel en .xyz",
        "Un QR code peut masquer une URL frauduleuse",
        "Demande de code confidentiel PIN",
      ],
      en: [
        "Unofficial .xyz domain",
        "A QR code can hide a deceptive destination URL",
        "Requests confidential PIN code",
      ],
      ar: [
        "نطاق غير رسمي ينتهي بـ .xyz",
        "رمز QR قد يخفي رابطاً احتيالياً",
        "طلب الرمز السري PIN",
      ],
    },
    correctReflex: {
      stop: {
        fr: "N'ouvrez pas le lien caché derrière un QR inconnu.",
        en: "Do not open the link hidden behind an unknown QR code.",
        ar: "لا تفتح الرابط المخفي وراء رمز QR غير موثوق.",
      },
      verify: {
        fr: "Scannez d'abord avec Mou3ayin Lien & QR pour voir la destination réelle.",
        en: "Inspect first with Mou3ayin Link & QR to inspect the real destination.",
        ar: "افحصه أولاً بأداة Mou3ayin لرؤية الوجهة الحقيقية.",
      },
      report: {
        fr: "Signalez l'affiche ou le QR suspect.",
        en: "Report the suspicious QR code.",
        ar: "أبلغ عن رمز QR المشبوه.",
      },
    },
  },
  {
    id: "fake-delivery-customs-link",
    channel: "LINK",
    isScam: true,
    scamType: "phishing_link",
    title: {
      fr: "Lien de faux colis bloqué en douane",
      en: "Fake parcel stuck at customs link",
      ar: "رابط مزيف لطرد عالق في الجمارك",
    },
    content: {
      fr: "https://poste-douane-frais.icu/payer-carte — « Votre colis est bloqué. Réglez 19,90 MAD de frais avant retour à l'expéditeur. »",
      en: "https://poste-douane-frais.icu/payer-carte — \"Your parcel is on hold. Pay 19.90 MAD clearance fee before return.\"",
      ar: "https://poste-douane-frais.icu/payer-carte — « طردك موقوف. ادفع 19.90 درهم قبل الإرجاع. »",
    },
    redFlags: {
      fr: [
        "Petit montant conçu pour récupérer vos données de carte",
        "Domaine suspect (.icu) non officiel",
        "Pression de retour imminent du colis",
      ],
      en: [
        "Small fee designed to harvest full card details",
        "Suspicious unofficial .icu domain",
        "Pressure that the parcel will be returned immediately",
      ],
      ar: [
        "مبلغ صغير الغرض منه سرقة بيانات بطاقتك الكاملة",
        "نطاق .icu مشبوه وغير رسمي",
        "ضغط حول إرجاع الطرد فوراً",
      ],
    },
    correctReflex: {
      stop: {
        fr: "N'entrez jamais votre carte bancaire depuis un lien imprévu.",
        en: "Never enter card details from an unexpected link.",
        ar: "لا تدخل بيانات بطاقتك أبداً عبر رابط غير متوقع.",
      },
      verify: {
        fr: "Vérifiez votre commande sur le site marchand où vous avez acheté.",
        en: "Check your order directly on the merchant site you bought from.",
        ar: "تحقق من طلبك مباشرة من المتجر الذي اشتريت منه.",
      },
      report: {
        fr: "Signalez le faux lien de livraison.",
        en: "Report the fake delivery link.",
        ar: "أبلغ عن رابط التوصيل المزيف.",
      },
    },
  },
  {
    id: "fake-tax-refund-email",
    channel: "EMAIL",
    isScam: true,
    scamType: "phishing_link",
    title: {
      fr: "Faux remboursement administratif",
      en: "Fake tax or public refund email",
      ar: "بريد إلكتروني مزيف حول استرداد ضريبي",
    },
    content: {
      fr: "Notification Remboursement : Vous êtes éligible à un virement de 1 850 MAD. Renseignez votre carte bancaire ici : https://remboursement-impots-ma.xyz/carte-bancaire",
      en: "Refund Notice: You are eligible for a 1,850 MAD refund. Enter your bank card details here: https://remboursement-impots-ma.xyz/carte-bancaire",
      ar: "إشعار استرداد: أنت مؤهل لاسترجاع مبلغ 1850 درهم. أدخل بطاقتك هنا: https://remboursement-impots-ma.xyz/carte-bancaire",
    },
    redFlags: {
      fr: [
        "Promesse d'argent inattendue",
        "Demande de carte bancaire pour recevoir un virement (impossible)",
        "Domaine .xyz non officiel",
      ],
      en: [
        "Unexpected refund promise",
        "Asks for bank card details to receive money (never needed)",
        "Unofficial .xyz domain",
      ],
      ar: [
        "وعد غير متوقع باستلام أموال",
        "طلب بيانات البطاقة البنكية لاستلام تحويل (غير منطقي)",
        "نطاق .xyz غير رسمي",
      ],
    },
    correctReflex: {
      stop: {
        fr: "Fermez l'e-mail ; on ne donne jamais sa carte pour recevoir un remboursement.",
        en: "Close the email; you never enter card numbers to receive funds.",
        ar: "أغلق البريد؛ لا يُطلب رقم البطاقة أبداً لاستلام الأموال.",
      },
      verify: {
        fr: "Consultez le portail officiel de l'administration en tapant son adresse vous-même.",
        en: "Visit the official agency portal by typing its address yourself.",
        ar: "زر البوابة الرسمية للإدارة عبر كتابة عنوانها بنفسك.",
      },
      report: {
        fr: "Signalez l'e-mail frauduleux.",
        en: "Report the phishing email.",
        ar: "أبلغ عن البريد الإلكتروني الاحتيالي.",
      },
    },
  },
  {
    id: "whatsapp-family-new-number",
    channel: "WHATSAPP",
    isScam: true,
    scamType: "urgent_transfer",
    title: {
      fr: "WhatsApp « J'ai changé de numéro »",
      en: "WhatsApp \"I changed my number\" scam",
      ar: "احتيال واتساب «لقد غيرت رقمي»",
    },
    content: {
      fr: "« Coucou maman, mon téléphone est cassé, j'utilise ce nouveau numéro. Je dois payer 2 400 MAD avant 16h, fais un virement sur ce RIB et n'en parle à personne. »",
      en: "\"Hi mom, my phone broke so I'm using this new number. I have an urgent 2,400 MAD bill due before 4pm. Send it to this IBAN and don't tell anyone.\"",
      ar: "« مرحباً أمي، هاتفي تعطل وأستعمل هذا الرقم الجديد. لدي فاتورة عاجلة بـ 2400 درهم قبل الرابعة. حوّل لهذا الحساب ولا تخبر أحداً. »",
    },
    redFlags: {
      fr: [
        "Nouveau numéro inconnu prétendant être un proche",
        "Demande de virement urgent vers un RIB inconnu",
        "Consigne de silence ou évitement d'appel vocal",
      ],
      en: [
        "Unknown number claiming to be a family member",
        "Urgent transfer request to an unfamiliar IBAN",
        "Secrecy request or avoids voice verification",
      ],
      ar: [
        "رقم مجهول يدعي أنه أحد أفراد العائلة",
        "طلب تحويل عاجل إلى حساب بنكي غير مألوف",
        "طلب التكتم وتجنب المكالمة الصوتية",
      ],
    },
    correctReflex: {
      stop: {
        fr: "Suspendez le virement avant toute vérification vocale.",
        en: "Pause the transfer before doing any voice check.",
        ar: "أوقف التحويل مؤقتاً قبل التحقق الصوتي.",
      },
      verify: {
        fr: "Appelez votre proche sur son ancien numéro habituel.",
        en: "Call your relative back on their usual saved phone number.",
        ar: "اتصل بقريبك على رقمه المعتاد المحفوظ لديك.",
      },
      report: {
        fr: "Signalez la tentative dans Vigilance IA et bloquez le numéro.",
        en: "Report the attempt in Vigilance IA and block the number.",
        ar: "أبلغ عن المحاولة في Vigilance IA واحظر الرقم.",
      },
    },
  },
  {
    id: "call-remote-access-scam",
    channel: "CALL",
    isScam: true,
    scamType: "vishing_fake_advisor",
    title: {
      fr: "Appel demandant d'installer une appli de contrôle à distance",
      en: "Call asking to install a remote-access app",
      ar: "مكالمة تطلب تثبيت تطبيق للتحكم عن بُعد",
    },
    content: {
      fr: "« Pour sécuriser votre mobile, installez l'application de partage d'écran et tapez votre code secret pendant que je vérifie votre session. »",
      en: "\"To secure your mobile banking, install the screen-sharing app and enter your PIN while I inspect your session.\"",
      ar: "« لتأمين تطبيقك البنكي، ثبّت تطبيق مشاركة الشاشة وأدخل رمزك السري بينما أفحص جلستك. »",
    },
    redFlags: {
      fr: [
        "Demande d'accès à distance à votre téléphone",
        "Demande de saisir votre code confidentiel sous observation",
      ],
      en: [
        "Request for remote control of your phone",
        "Asking you to type your PIN while sharing screen",
      ],
      ar: [
        "طلب التحكم عن بُعد في هاتفك",
        "طلب إدخال رمزك السري أثناء مشاركة الشاشة",
      ],
    },
    correctReflex: {
      stop: {
        fr: "Raccrochez immédiatement et n'installez rien.",
        en: "Hang up immediately and install nothing.",
        ar: "أغلق المكالمة فوراً ولا تثبّت أي تطبيق.",
      },
      verify: {
        fr: "Contactez la banque uniquement via le canal officiel.",
        en: "Contact the bank only via its official channel.",
        ar: "تواصل مع البنك عبر قناته الرسمية فقط.",
      },
      report: {
        fr: "Signalez cet appel dans Gardien de l'appel.",
        en: "Report this call inside Call Guardian.",
        ar: "أبلغ عن هذه المكالمة في حارس المكالمات.",
      },
    },
  },
  {
    id: "qr-payment-uri-trap",
    channel: "QR",
    isScam: true,
    scamType: "urgent_transfer",
    title: {
      fr: "QR code pré-remplissant un paiement de 4 500 MAD",
      en: "QR code pre-filling a 4,500 MAD transfer",
      ar: "رمز QR يجهز تحويلاً بـ 4500 درهم",
    },
    content: {
      fr: "pay://transfer?to=MA6400000000999900000001&amount=4500&note=urgent — Envoyé par un inconnu prétendant vous « rembourser ».",
      en: "pay://transfer?to=MA6400000000999900000001&amount=4500&note=urgent — Sent by a stranger claiming to \"send you money\".",
      ar: "pay://transfer?to=MA6400000000999900000001&amount=4500&note=urgent — أرسله شخص غريب يدعي أنه سيعيد لك المال.",
    },
    redFlags: {
      fr: [
        "QR de paiement sortant déguisé en encaissement",
        "Montant pré-rempli élevé (4 500 MAD)",
      ],
      en: [
        "Outgoing payment QR disguised as incoming funds",
        "High pre-filled transfer amount (4,500 MAD)",
      ],
      ar: [
        "رمز دفع صادر مُقنّع كعملية استلام",
        "مبلغ مرتفع مملوء مسبقاً (4500 درهم)",
      ],
    },
    correctReflex: {
      stop: {
        fr: "Ne validez jamais un QR pour recevoir de l'argent.",
        en: "Never scan and approve a payment QR to receive money.",
        ar: "لا توافق أبداً على رمز QR للدفع من أجل استلام مال.",
      },
      verify: {
        fr: "Inspectez d'abord le QR dans Mou3ayin Lien & QR.",
        en: "Inspect the QR first in Mou3ayin Link & QR.",
        ar: "افحص الرمز أولاً في Mou3ayin.",
      },
      report: {
        fr: "Signalez la tentative dans Vigilance IA.",
        en: "Report the attempt in Vigilance IA.",
        ar: "أبلغ عن المحاولة في Vigilance IA.",
      },
    },
  },
  {
    id: "at-trick-phishing-url",
    channel: "LINK",
    isScam: true,
    scamType: "phishing_link",
    title: {
      fr: "Lien trompeur utilisant le symbole @",
      en: "Deceptive URL using the @ symbol trick",
      ar: "رابط مخادع يستعمل الرمز @",
    },
    content: {
      fr: "https://banque-demo.example@collecteur-fraude.test/login — Le début ressemble au site officiel mais redirige en réalité vers collecteur-fraude.test.",
      en: "https://banque-demo.example@collecteur-fraude.test/login — Starts like the official site yet actually connects to collecteur-fraude.test.",
      ar: "https://banque-demo.example@collecteur-fraude.test/login — يبدأ وكأنه الموقع الرسمي لكنه يوجه فعلياً إلى خادم خارجي.",
    },
    redFlags: {
      fr: [
        "Présence de @ avant le vrai domaine de destination",
        "Usurpation visuelle du nom officiel",
      ],
      en: [
        "@ userinfo trick hiding the true destination host",
        "Visual impersonation of the official domain",
      ],
      ar: [
        "خدعة الرمز @ لإخفاء الخادم الحقيقي",
        "انتحال بصري للنطاق الرسمي",
      ],
    },
    correctReflex: {
      stop: {
        fr: "Ne cliquez pas sur un lien contenant @.",
        en: "Never click a link containing @ in the host section.",
        ar: "لا تنقر على رابط يحتوي على @ في عنوان الموقع.",
      },
      verify: {
        fr: "Collez le lien dans Mou3ayin Lien & QR pour voir le domaine réel.",
        en: "Paste the URL in Mou3ayin Link & QR to see the true domain.",
        ar: "ألصق الرابط في Mou3ayin لكشف النطاق الحقيقي.",
      },
      report: {
        fr: "Signalez ce lien trompeur.",
        en: "Report this deceptive link.",
        ar: "أبلغ عن هذا الرابط المخادع.",
      },
    },
  },
  {
    id: "legit-monthly-statement",
    channel: "EMAIL",
    isScam: false,
    scamType: "legitimate",
    title: {
      fr: "Notification légitime de relevé mensuel",
      en: "Legitimate monthly e-statement notice",
      ar: "إشعار رسمي بتوفر كشف الحساب الشهري",
    },
    content: {
      fr: "Information Banque Démo : Votre relevé mensuel d'opérations est disponible dans votre espace client habituel. Aucun lien direct de connexion ni aucune demande de code ne figure dans ce message.",
      en: "Banque Démo Info: Your monthly account statement is ready in your regular client space. This notice includes no direct login link and never asks for codes.",
      ar: "إشعار Banque Démo: كشف حسابك الشهري متاح الآن في فضائك البنكي المعتاد. لا يتضمن هذا الإشعار أي رابط تسجيل دخول أو طلب رمز سري.",
    },
    redFlags: { fr: [], en: [], ar: [] },
    correctReflex: {
      stop: {
        fr: "Aucun danger détecté : le message n'impose aucune urgence.",
        en: "No danger detected: the message applies zero pressure.",
        ar: "لا يوجد خطر: الرسالة لا تفرض أي استعجال.",
      },
      verify: {
        fr: "Ouvrez vous-même votre application bancaire habituelle pour consulter le relevé.",
        en: "Open your regular banking app yourself to view the statement.",
        ar: "افتح تطبيقك البنكي المعتاد بنفسك للاطلاع على الكشف.",
      },
      report: {
        fr: "Aucun signalement nécessaire.",
        en: "No report needed.",
        ar: "لا حاجة للإبلاغ.",
      },
    },
  },
  {
    id: "legit-3ds-purchase-notice",
    channel: "SMS",
    isScam: false,
    scamType: "legitimate",
    title: {
      fr: "Code 3D-Secure pour un achat que vous venez d'initier",
      en: "3D-Secure code for your own active purchase",
      ar: "رمز تأكيد 3D-Secure لعملية شراء قمت بها الآن",
    },
    content: {
      fr: "Banque Démo : Code 482910 pour valider votre paiement de 240,00 MAD chez LIBRAIRIE CENTRALE. La banque ne vous demandera jamais votre code confidentiel.",
      en: "Banque Démo: Code 482910 to confirm your 240.00 MAD payment at LIBRAIRIE CENTRALE. Your bank will never ask for your confidential code.",
      ar: "Banque Démo: الرمز 482910 لتأكيد شرائك بمبلغ 240.00 درهم لدى LIBRAIRIE CENTRALE. لن يطلب البنك منك رمزك السري أبداً.",
    },
    redFlags: { fr: [], en: [], ar: [] },
    correctReflex: {
      stop: {
        fr: "Si vous n'êtes pas à l'origine de cet achat, arrêtez tout et ne validez pas.",
        en: "If you did not initiate this purchase, stop and do not enter it.",
        ar: "إذا لم تقم أنت بهذا الشراء، توقف فوراً ولا تدخل الرمز.",
      },
      verify: {
        fr: "Vérifiez que le marchand et le montant correspondent exactement à votre panier.",
        en: "Confirm the merchant name and exact amount match your checkout.",
        ar: "تحقق من تطابق اسم المتجر والمبلغ مع عملية الشراء الخاصة بك.",
      },
      report: {
        fr: "Signalez immédiatement uniquement si l'opération est inconnue.",
        en: "Report immediately only if you do not recognize the payment.",
        ar: "أبلغ فوراً فقط إذا كانت العملية غير معروفة لديك.",
      },
    },
  },
  {
    id: "legit-verified-branch-call",
    channel: "CALL",
    isScam: false,
    scamType: "legitimate",
    title: {
      fr: "Appel vérifié de confirmation de rendez-vous en agence",
      en: "Verified branch appointment confirmation call",
      ar: "مكالمة موثوقة لتأكيد موعد في الوكالة",
    },
    content: {
      fr: "Appel vérifié Banque Démo : « Bonjour, votre rendez-vous demandé en agence est confirmé mardi à 10h30. Apportez uniquement votre pièce d'identité. Aucun code ni virement demandé. »",
      en: "Verified Banque Démo call: \"Hello, your requested branch appointment is confirmed Tuesday at 10:30 AM. Bring only your ID. No code or transfer is needed.\"",
      ar: "مكالمة موثوقة من Banque Démo: « مرحباً، تم تأكيد موعدك في الوكالة ليوم الثلاثاء 10:30 صباحاً. أحضر بطاقتك الوطنية فقط. لا يُطلب أي رمز أو تحويل. »",
    },
    redFlags: { fr: [], en: [], ar: [] },
    correctReflex: {
      stop: {
        fr: "Appel cohérent avec votre demande, sans urgence ni demande de code.",
        en: "Matches a request you made, with zero urgency or code ask.",
        ar: "مكالمة متوافقة مع طلبك وبدون استعجال أو طلب رموز.",
      },
      verify: {
        fr: "Confirmez la date dans votre application officielle si besoin.",
        en: "Double-check the date in your official app if needed.",
        ar: "تأكد من الموعد داخل التطبيق الرسمي عند الحاجة.",
      },
      report: {
        fr: "Aucun signalement nécessaire.",
        en: "No report needed.",
        ar: "لا حاجة للإبلاغ.",
      },
    },
  },
];
