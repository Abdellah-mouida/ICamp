export type ScenarioChannel =
  | "SMS"
  | "EMAIL"
  | "URL"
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
      fr: "« Bonjour, service fraude de votre banque. Un virement de 4 500 MAD vient d'être lancé depuis Tanger. Dictez-moi le code reçu par SMS pour annuler l'opération tout de suite. »",
      en: "\"Hello, bank fraud department here. A 4,500 MAD transfer just started from Tangier. Read me the SMS code you just received so I can cancel it right away.\"",
      ar: "« مرحباً، معك قسم مكافحة الاحتيال بالبنك. هناك تحويل بمبلغ 4500 درهم انطلق الآن من طنجة. أملِ عليّ الرمز الذي وصلك عبر رسالة SMS لإلغاء العملية فوراً. »",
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
        fr: "Signalez l'appel frauduleux dans Wafa Shield.",
        en: "Report the scam call inside Wafa Shield.",
        ar: "أبلغ عن المكالمة الاحتيالية داخل Wafa Shield.",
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
      fr: "ALERTE BANQUE : Votre carte est temporairement bloquée. Confirmez vos informations sous 12h pour éviter la résiliation : https://wafa-verif-portail.xyz",
      en: "BANK ALERT: Your card is temporarily blocked. Confirm your details within 12h to avoid closure: https://wafa-verif-portail.xyz",
      ar: "تنبيه بنكي: تم تعليق بطاقتك مؤقتاً. أكد بياناتك خلال 12 ساعة لتجنب الإلغاء: https://wafa-verif-portail.xyz",
    },
    redFlags: {
      fr: [
        "Domaine externe non officiel (.xyz)",
        "Menace de blocage avec compte à rebours",
        "Demande de saisie d'identifiants via un lien SMS",
      ],
      en: [
        "Unofficial external domain (.xyz)",
        "Threat of closure with a strict countdown",
        "Asks to enter credentials through an SMS link",
      ],
      ar: [
        "نطاق خارجي غير رسمي (.xyz)",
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
        fr: "Consultez l'état de votre carte directement dans l'application officielle.",
        en: "Check your card status directly inside the official app.",
        ar: "تحقق من حالة بطاقتك مباشرة داخل التطبيق الرسمي.",
      },
      report: {
        fr: "Signalez le SMS et le lien suspect.",
        en: "Report the SMS and suspicious URL.",
        ar: "أبلغ عن الرسالة والرابط المشبوه.",
      },
    },
  },
  {
    id: "fake-delivery-customs-fee",
    channel: "SMS",
    isScam: true,
    scamType: "phishing_link",
    title: {
      fr: "Faux colis bloqué en douane",
      en: "Fake parcel stuck at customs",
      ar: "طرد وهمي عالق في الجمارك",
    },
    content: {
      fr: "PosteExpress : Votre colis #MA8492 est bloqué. Réglez 19,90 MAD de frais de dossier sur https://poste-ma-suivi.top avant retour à l'expéditeur.",
      en: "PosteExpress: Your parcel #MA8492 is on hold. Pay 19.90 MAD clearance fee at https://poste-ma-suivi.top before return.",
      ar: "بريد إكسبرس: طردك رقم #MA8492 موقوف. ادفع 19.90 درهم كرسوم عبر https://poste-ma-suivi.top قبل إرجاعه.",
    },
    redFlags: {
      fr: [
        "Petit montant conçu pour récupérer vos données de carte",
        "Domaine suspect (.top) imitant un transporteur",
        "Pression de retour imminent du colis",
      ],
      en: [
        "Small fee designed to harvest full card details",
        "Lookalike domain (.top) imitating a courier",
        "Pressure that the parcel will be returned immediately",
      ],
      ar: [
        "مبلغ صغير الغرض منه سرقة بيانات بطاقتك الكاملة",
        "نطاق مشبوه (.top) ينتحل صفة شركة توصيل",
        "ضغط حول إرجاع الطرد فوراً",
      ],
    },
    correctReflex: {
      stop: {
        fr: "N'entrez jamais votre carte bancaire depuis un lien SMS imprévu.",
        en: "Never enter card details from an unexpected SMS link.",
        ar: "لا تدخل بيانات بطاقتك أبداً عبر رابط غير متوقع في رسالة نصية.",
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
      fr: "Notification Remboursement : Vous êtes éligible à un virement de 1 850 MAD. Renseignez votre RIB et votre carte bancaire ici pour recevoir les fonds : https://remboursement-portail.info",
      en: "Refund Notice: You are eligible for a 1,850 MAD refund. Enter your IBAN and bank card details here to claim: https://remboursement-portail.info",
      ar: "إشعار استرداد: أنت مؤهل لاسترجاع مبلغ 1850 درهم. أدخل رقم حسابك البنكي وبطاقتك هنا للاستلام: https://remboursement-portail.info",
    },
    redFlags: {
      fr: [
        "Promesse d'argent inattendue",
        "Demande de carte bancaire pour recevoir un virement (impossible)",
        "Domaine .info non officiel",
      ],
      en: [
        "Unexpected refund promise",
        "Asks for bank card details to receive money (never needed)",
        "Unofficial .info domain",
      ],
      ar: [
        "وعد غير متوقع باستلام أموال",
        "طلب بيانات البطاقة البنكية لاستلام تحويل (غير منطقي)",
        "نطاق .info غير رسمي",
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
      fr: "« Coucou maman, mon téléphone est cassé, j'utilise ce nouveau numéro. Je dois payer une facture urgente de 2 400 MAD avant 16h et mon appli bloque. Tu peux faire un virement sur ce RIB ? Je te rembourse ce soir. »",
      en: "\"Hi mom, my phone broke so I'm using this new number. I have an urgent 2,400 MAD bill due before 4pm and my app isn't working. Can you send it to this IBAN? I'll pay you back tonight.\"",
      ar: "« مرحباً أمي، هاتفي تعطل وأستعمل هذا الرقم الجديد. لدي فاتورة عاجلة بـ 2400 درهم قبل الرابعة وتطبيقي متوقف. هل يمكنك التحويل لهذا الحساب وسأعيد لك المبلغ مساءً؟ »",
    },
    redFlags: {
      fr: [
        "Nouveau numéro inconnu prétendant être un proche",
        "Demande de virement urgent vers un RIB inconnu",
        "Refuse ou évite un appel vocal de vérification",
      ],
      en: [
        "Unknown number claiming to be a family member",
        "Urgent transfer request to an unfamiliar IBAN",
        "Avoids voice verification under time pressure",
      ],
      ar: [
        "رقم مجهول يدعي أنه أحد أفراد العائلة",
        "طلب تحويل عاجل إلى حساب بنكي غير مألوف",
        "تجنب المكالمة الصوتية بحجة الاستعجال",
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
        fr: "Signalez la tentative et bloquez le numéro.",
        en: "Report the attempt and block the number.",
        ar: "أبلغ عن المحاولة واحظر الرقم.",
      },
    },
  },
  {
    id: "fake-marketplace-buyer",
    channel: "WHATSAPP",
    isScam: true,
    scamType: "phishing_link",
    title: {
      fr: "Faux acheteur sur site d'annonces",
      en: "Fake marketplace buyer link",
      ar: "مشتري مزيف في موقع إعلانات",
    },
    content: {
      fr: "« Parfait pour votre ordinateur ! J'ai déjà payé via le service sécurisé de livraison. Cliquez ici et saisissez votre carte pour encaisser les 3 800 MAD. »",
      en: "\"Great, I'll take the laptop! I already paid through the secure courier service. Click here and enter your card to receive the 3,800 MAD.\"",
      ar: "« ممتاز سأشتري الحاسوب! لقد دفعت عبر خدمة التوصيل الآمنة. انقر هنا وأدخل بطاقتك لاستلام 3800 درهم. »",
    },
    redFlags: {
      fr: [
        "L'acheteur envoie un lien de paiement externe",
        "On vous demande votre carte pour recevoir un paiement",
        "Faux service de séquestre",
      ],
      en: [
        "Buyer pushes an external payment link",
        "Asks for your card details to receive money",
        "Fake escrow service branding",
      ],
      ar: [
        "المشتري يرسل رابط دفع خارجي",
        "يطلب بيانات بطاقتك لاستلام ثمن البيع",
        "انتحال خدمة وساطة آمنة وهمية",
      ],
    },
    correctReflex: {
      stop: {
        fr: "Refusez tout lien envoyé par un acheteur pour « encaisser ».",
        en: "Refuse any link sent by a buyer to \"claim\" payment.",
        ar: "ارفض أي رابط يرسله المشتري بحجة «استلام المال».",
      },
      verify: {
        fr: "Utilisez uniquement les méthodes officielles de la plateforme ou le paiement en main propre.",
        en: "Use only the marketplace's official app flow or in-person payment.",
        ar: "استخدم فقط آليات المنصة الرسمية أو الدفع عند التسليم.",
      },
      report: {
        fr: "Signalez le profil sur la plateforme et dans Wafa Shield.",
        en: "Report the buyer on the marketplace and in Wafa Shield.",
        ar: "أبلغ عن الحساب في المنصة وفي Wafa Shield.",
      },
    },
  },
  {
    id: "crypto-guaranteed-returns",
    channel: "WHATSAPP",
    isScam: true,
    scamType: "urgent_transfer",
    title: {
      fr: "Promesse de rendement crypto garanti",
      en: "Guaranteed crypto return promise",
      ar: "وعد بأرباح مضمونة في العملات الرقمية",
    },
    content: {
      fr: "« Rejoignez notre groupe VIP Trading : déposez 1 500 MAD aujourd'hui et recevez 9 000 MAD garantis en 48h grâce à notre robot IA. Places limitées ! »",
      en: "\"Join our VIP Trading group: deposit 1,500 MAD today and get 9,000 MAD guaranteed in 48h with our AI bot. Limited spots!\"",
      ar: "« انضم لمجموعة التداول الخاصة: أودع 1500 درهم اليوم واحصل على 9000 درهم مضمونة خلال 48 ساعة بفضل روبوت الذكاء الاصطناعي! »",
    },
    redFlags: {
      fr: [
        "Rendement irréaliste garanti sans risque",
        "Offre à durée limitée pour précipiter le dépôt",
        "Demande de virement vers un compte personnel",
      ],
      en: [
        "Unrealistic guaranteed profit with zero risk",
        "Artificial scarcity to rush a deposit",
        "Transfer requested to an unverified personal account",
      ],
      ar: [
        "أرباح خيالية مضمونة بدون مخاطر",
        "إلحاح بحجة محدودية المقاعد",
        "طلب تحويل نحو حساب شخصي غير موثوق",
      ],
    },
    correctReflex: {
      stop: {
        fr: "Aucun placement légitime ne garantit de tels gains en 48h.",
        en: "No legitimate investment guarantees returns like that in 48h.",
        ar: "لا يوجد استثمار حقيقي يضمن مثل هذه الأرباح خلال 48 ساعة.",
      },
      verify: {
        fr: "Vérifiez l'agrément de l'organisme auprès des autorités financières officielles.",
        en: "Verify any financial firm through official regulatory registries.",
        ar: "تحقق من ترخيص أي جهة مالية عبر الهيئات الرقابية الرسمية.",
      },
      report: {
        fr: "Signalez le groupe et la tentative d'escroquerie.",
        en: "Report the group and scam attempt.",
        ar: "أبلغ عن المجموعة ومحاولة الاحتيال.",
      },
    },
  },
  {
    id: "fake-remote-task-job",
    channel: "WHATSAPP",
    isScam: true,
    scamType: "urgent_transfer",
    title: {
      fr: "Fausse offre d'emploi à la tâche",
      en: "Fake remote task-scam job offer",
      ar: "عرض عمل مزيف عبر الإنترنت بمهام مدفوعة",
    },
    content: {
      fr: "« Gagnez 500 MAD/jour en aimant des vidéos. Pour débloquer votre commission de 1 200 MAD, effectuez d'abord un dépôt de validation de 400 MAD. »",
      en: "\"Earn 500 MAD/day liking videos. To unlock your 1,200 MAD commission, complete a 400 MAD verification deposit first.\"",
      ar: "« اربح 500 درهم يومياً عبر الإعجاب بالفيديوهات. لفتح عمولتك البالغة 1200 درهم، أرسل أولاً إيداع تفعيل بقيمة 400 درهم. »",
    },
    redFlags: {
      fr: [
        "Demande de payer pour recevoir son propre salaire",
        "Tâches simplistes avec gains disproportionnés",
        "Escalades de dépôts demandés",
      ],
      en: [
        "Asks you to pay money to unlock your earnings",
        "Trivial tasks promising disproportionate pay",
        "Escalating deposit requirements",
      ],
      ar: [
        "يطلب منك دفع المال لاستلام أرباحك",
        "مهام بسيطة بأجور غير منطقية",
        "طلبات إيداع متكررة ومتزايدة",
      ],
    },
    correctReflex: {
      stop: {
        fr: "Ne versez jamais d'argent pour débloquer un salaire ou une prime.",
        en: "Never send money to unlock a salary or bonus.",
        ar: "لا ترسل أي مال أبداً لفتح راتب أو مكافأة.",
      },
      verify: {
        fr: "Vérifiez l'existence officielle de l'entreprise recruteuse.",
        en: "Verify the recruiting company through its official website.",
        ar: "تحقق من وجود الشركة الموظِّفة عبر موقعها الرسمي.",
      },
      report: {
        fr: "Signalez cette offre frauduleuse.",
        en: "Report this fraudulent job offer.",
        ar: "أبلغ عن عرض العمل الاحتيالي.",
      },
    },
  },
  {
    id: "fake-loyalty-prize-url",
    channel: "URL",
    isScam: true,
    scamType: "phishing_link",
    title: {
      fr: "Faux tirage au sort fidélité client",
      en: "Fake bank loyalty prize page",
      ar: "صفحة مزيفة لجائزة ولاء بنكية",
    },
    content: {
      fr: "https://cadeau-client-fidelite-2026.click — « Félicitations ! Vous avez gagné un smartphone. Payez 10 MAD de livraison avec votre carte. »",
      en: "https://cadeau-client-fidelite-2026.click — \"Congratulations! You won a smartphone. Pay 10 MAD shipping with your card.\"",
      ar: "https://cadeau-client-fidelite-2026.click — « تهانينا! ربحت هاتفاً ذكياً. ادفع 10 دراهم للتوصيل ببطاقتك. »",
    },
    redFlags: {
      fr: [
        "Gain à un concours auquel vous n'avez pas participé",
        "Domaine .click suspect",
        "Demande de carte bancaire pour « frais symboliques »",
      ],
      en: [
        "Prize from a contest you never entered",
        "Suspicious .click domain",
        "Requests full card details for a \"symbolic fee\"",
      ],
      ar: [
        "جائزة من مسابقة لم تشارك فيها",
        "نطاق .click مشبوه",
        "طلب بيانات البطاقة الكاملة مقابل «رسوم رمزية»",
      ],
    },
    correctReflex: {
      stop: {
        fr: "Fermez la page sans rien saisir.",
        en: "Close the page without entering any information.",
        ar: "أغلق الصفحة دون إدخال أي بيانات.",
      },
      verify: {
        fr: "Les campagnes officielles figurent dans votre espace ou site officiel de la banque.",
        en: "Official promotions appear inside your bank's official channels.",
        ar: "العروض الرسمية تظهر فقط داخل القنوات الرسمية للبنك.",
      },
      report: {
        fr: "Signalez l'URL suspecte.",
        en: "Report the suspicious URL.",
        ar: "أبلغ عن الرابط المشبوه.",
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
      fr: "Information Wafa Shield : Votre relevé mensuel d'opérations est disponible dans votre espace client habituel. Pour votre sécurité, aucun lien direct de connexion ni aucune demande de code ne figure dans ce message.",
      en: "Wafa Shield Info: Your monthly account statement is ready in your regular client space. For your safety, this notice includes no direct login link and never asks for codes.",
      ar: "إشعار Wafa Shield: كشف حسابك الشهري متاح الآن في فضائك البنكي المعتاد. حرصاً على أمانك، لا يتضمن هذا الإشعار أي رابط تسجيل دخول أو طلب رمز سري.",
    },
    redFlags: {
      fr: [],
      en: [],
      ar: [],
    },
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
      fr: "Wafa Shield : Code 482910 pour valider votre paiement de 240,00 MAD chez LIBRAIRIE CENTRALE. Ne partagez JAMAIS ce code avec qui que ce soit, même un conseiller.",
      en: "Wafa Shield: Code 482910 to confirm your 240.00 MAD payment at LIBRAIRIE CENTRALE. NEVER share this code with anyone, including bank staff.",
      ar: "Wafa Shield: الرمز 482910 لتأكيد شرائك بمبلغ 240.00 درهم لدى LIBRAIRIE CENTRALE. لا تشارك هذا الرمز أبداً مع أي شخص.",
    },
    redFlags: {
      fr: [],
      en: [],
      ar: [],
    },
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
        fr: "Signalez immédiatement si l'opération est inconnue.",
        en: "Report immediately only if you do not recognize the payment.",
        ar: "أبلغ فوراً فقط إذا كانت العملية غير معروفة لديك.",
      },
    },
  },
  {
    id: "legit-branch-appointment",
    channel: "EMAIL",
    isScam: false,
    scamType: "legitimate",
    title: {
      fr: "Confirmation de rendez-vous en agence",
      en: "Legitimate branch appointment confirmation",
      ar: "تأكيد موعد في الوكالة البنكية",
    },
    content: {
      fr: "Confirmation : Votre rendez-vous demandé en agence est prévu mardi à 10h30. Apportez uniquement votre pièce d'identité. Aucun code ni paiement en ligne n'est demandé.",
      en: "Confirmation: Your requested branch appointment is set for Tuesday at 10:30 AM. Please bring your ID only. No secret code or online payment is required.",
      ar: "تأكيد: موعدك الذي طلبته في الوكالة محدد ليوم الثلاثاء الساعة 10:30 صباحاً. أحضر بطاقة هويتك فقط. لا يُطلب أي رمز سري أو دفع إلكتروني.",
    },
    redFlags: {
      fr: [],
      en: [],
      ar: [],
    },
    correctReflex: {
      stop: {
        fr: "Message cohérent avec votre demande, sans lien suspect ni urgence.",
        en: "Matches a request you made, with no suspicious link or pressure.",
        ar: "رسالة متوافقة مع طلبك وبدون روابط مشبوهة أو استعجال.",
      },
      verify: {
        fr: "Confirmez la date dans votre espace client si besoin.",
        en: "Double-check the date in your official client area if needed.",
        ar: "تأكد من الموعد داخل فضائك الرسمي عند الحاجة.",
      },
      report: {
        fr: "Aucun signalement nécessaire.",
        en: "No report needed.",
        ar: "لا حاجة للإبلاغ.",
      },
    },
  },
];
