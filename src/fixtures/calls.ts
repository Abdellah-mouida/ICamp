import type { CallScriptFixture } from "./types";

export const CALL_SCRIPT_FIXTURES: CallScriptFixture[] = [
  {
    id: "call-otp-fraud-dept",
    title: {
      fr: "Faux service fraude demandant un code OTP",
      en: "Fake fraud department asking for SMS OTP",
      ar: "قسم احتيال مزيف يطلب رمز OTP",
    },
    callerLabel: {
      fr: "Numéro non vérifié · Se présente comme « Service Fraude »",
      en: "Unverified number · Claims to be \"Fraud Desk\"",
      ar: "رقم غير موثوق · يدعي أنه «قسم مكافحة الاحتيال»",
    },
    callerDisplay: "+212 6 00 00 09 01 (Fictif)",
    verifiedByBank: false,
    expectedLevel: "DANGEROUS",
    profileTarget: "SENIOR",
    lines: [
      {
        speaker: "caller",
        text: {
          fr: "Bonjour Monsieur, ici le service sécurité de votre banque. Nous bloquons une alerte urgente sur votre compte.",
          en: "Hello sir, this is your bank's security desk. We are stopping an urgent alert on your account.",
          ar: "مرحباً سيدي، معك قسم الأمن بالبنك. نعمل على إيقاف تنبيه عاجل على حسابك.",
        },
        clueId: "impersonation_bank",
        clueLabel: {
          fr: "Se prétend agent bancaire",
          en: "Impersonates bank agent",
          ar: "ينتحل صفة موظف بنكي",
        },
        riskDelta: 25,
      },
      {
        speaker: "caller",
        text: {
          fr: "Un virement de 4 800 MAD vient d'être lancé depuis une autre ville. Il reste moins de deux minutes pour l'annuler.",
          en: "A 4,800 MAD transfer just started from another city. You have under two minutes to cancel it.",
          ar: "تم إطلاق تحويل بقيمة 4800 درهم من مدينة أخرى. لديك أقل من دقيقتين لإلغائه.",
        },
        clueId: "artificial_urgency",
        clueLabel: {
          fr: "Pression et compte à rebours",
          en: "Time pressure & countdown",
          ar: "ضغط واستعجال بمهلة قصيرة",
        },
        riskDelta: 25,
      },
      {
        speaker: "client",
        text: {
          fr: "Je n'ai fait aucun virement ! Que faut-il faire ?",
          en: "I didn't make any transfer! What should I do?",
          ar: "لم أقم بأي تحويل! ماذا عليّ أن أفعل؟",
        },
      },
      {
        speaker: "caller",
        text: {
          fr: "Dictez-moi immédiatement le code OTP à 6 chiffres que vous venez de recevoir par SMS et gardez cet appel confidentiel.",
          en: "Read me the 6-digit OTP code you just received by SMS right now and keep this call confidential.",
          ar: "أملِ عليّ فوراً رمز OTP المكوّن من 6 أرقام الذي وصلك عبر SMS وأبقِ هذه المكالمة سرية.",
        },
        clueId: "otp_and_secrecy",
        clueLabel: {
          fr: "Demande de code OTP + secret",
          en: "OTP code request + secrecy",
          ar: "طلب رمز OTP + السرية",
        },
        riskDelta: 45,
      },
    ],
    summary: {
      fr: "Tentative classique de vol de code OTP sous prétexte d'annuler un faux virement.",
      en: "Classic OTP theft attempt pretending to cancel a fake transfer.",
      ar: "محاولة تقليدية لسرقة رمز التحقق OTP بحجة إلغاء تحويل وهمي.",
    },
    redFlags: {
      fr: [
        "Demande directe du code reçu par SMS",
        "Pression de temps inférieure à 2 minutes",
        "Consigne de garder l'appel secret",
      ],
      en: [
        "Direct request for your SMS verification code",
        "Artificial under-two-minute deadline",
        "Instruction to keep the call confidential",
      ],
      ar: [
        "طلب مباشر لرمز التحقق عبر SMS",
        "ضغط زمني مصطنع بأقل من دقيقتين",
        "طلب إبقاء المكالمة سرية",
      ],
    },
    recommendedAction: {
      fr: "Raccrochez immédiatement. La banque ne vous demandera jamais votre code confidentiel.",
      en: "Hang up immediately. Your bank will never ask for your confidential code.",
      ar: "أغلق المكالمة فوراً. لن يطلب البنك منك رمزك السري أبداً.",
    },
  },
  {
    id: "call-safe-account-transfer",
    title: {
      fr: "Faux conseiller demandant un virement vers un « compte sécurisé »",
      en: "Fake advisor asking to move funds to a \"safe account\"",
      ar: "مستشار مزيف يطلب التحويل إلى «حساب آمن»",
    },
    callerLabel: {
      fr: "Numéro masqué · Prétend protéger votre solde",
      en: "Masked caller · Claims to protect your balance",
      ar: "رقم مجهول · يدعي حماية رصيدك",
    },
    callerDisplay: "+212 6 00 00 09 02 (Fictif)",
    verifiedByBank: false,
    expectedLevel: "DANGEROUS",
    profileTarget: "ENTREPRENEUR",
    lines: [
      {
        speaker: "caller",
        text: {
          fr: "Votre compte professionnel est ciblé par des pirates. Nous devons agir en urgence avant la fermeture.",
          en: "Your business account is being targeted by hackers. We must act urgently before closure.",
          ar: "حسابك المهني مستهدف من طرف قراصنة. يجب التصرف بسرعة.",
        },
        clueId: "fear_tactic",
        clueLabel: {
          fr: "Discours anxiogène",
          en: "Fear-inducing claim",
          ar: "خطاب تخويفي عاجل",
        },
        riskDelta: 30,
      },
      {
        speaker: "caller",
        text: {
          fr: "Effectuez tout de suite un virement vers le RIB temporaire de sauvegarde que je vais vous dicter, sans en parler à votre agence.",
          en: "Send an immediate transfer to the temporary safeguard IBAN I am dictating, without telling your branch.",
          ar: "قم فوراً بتحويل الرصيد نحو الحساب الاحتياطي المؤقت الذي سأمليه عليك دون إخبار وكالتك.",
        },
        clueId: "safe_account_scam",
        clueLabel: {
          fr: "Demande de virement vers un tiers + secret",
          en: "Transfer to unknown IBAN + secrecy",
          ar: "طلب تحويل إلى حساب غير مألوف + سرية",
        },
        riskDelta: 62,
      },
    ],
    summary: {
      fr: "Une banque ne demande jamais de transférer votre argent vers un « compte de sauvegarde ».",
      en: "A bank never asks you to move funds into a \"safeguard account\".",
      ar: "لا يطلب البنك أبداً تحويل أموالك إلى «حساب حماية مؤقت».",
    },
    redFlags: {
      fr: [
        "Demande de virement vers un nouveau RIB inconnu",
        "Demande d'éviter votre agence habituelle",
        "Urgence extrême",
      ],
      en: [
        "Transfer requested to an unfamiliar IBAN",
        "Told not to contact your regular branch",
        "Extreme urgency",
      ],
      ar: [
        "طلب تحويل إلى رقم حساب غير معروف",
        "منعك من التواصل مع وكالتك المعتادة",
        "استعجال مفرط",
      ],
    },
    recommendedAction: {
      fr: "Raccrochez et vérifiez votre compte via les canaux officiels de la banque.",
      en: "Hang up and check your account through official banking channels.",
      ar: "أغلق المكالمة وتحقق من حسابك عبر القنوات الرسمية للبنك.",
    },
  },
  {
    id: "call-remote-access-app",
    title: {
      fr: "Demande d'installation d'une application de contrôle à distance",
      en: "Request to install a remote-access app",
      ar: "طلب تثبيت تطبيق للتحكم عن بُعد",
    },
    callerLabel: {
      fr: "Numéro non vérifié · Prétend assister à distance",
      en: "Unverified number · Offers remote support",
      ar: "رقم غير موثوق · يعرض مساعدة عن بُعد",
    },
    callerDisplay: "+212 6 00 00 09 03 (Fictif)",
    verifiedByBank: false,
    expectedLevel: "DANGEROUS",
    profileTarget: "SENIOR",
    lines: [
      {
        speaker: "caller",
        text: {
          fr: "Pour sécuriser votre application bancaire, téléchargez l'outil de prise en main à distance et donnez-moi l'identifiant d'accès.",
          en: "To secure your banking app, install the remote desktop tool and read me the access ID.",
          ar: "لتأمين تطبيقك البنكي، ثبّت تطبيق التحكم عن بُعد وأعطني رمز الوصول.",
        },
        clueId: "remote_access",
        clueLabel: {
          fr: "Demande d'accès à distance à l'écran",
          en: "Remote screen control request",
          ar: "طلب التحكم عن بُعد في الهاتف",
        },
        riskDelta: 55,
      },
      {
        speaker: "caller",
        text: {
          fr: "Ensuite ouvrez votre banque et tapez votre code confidentiel pendant que je vérifie la session.",
          en: "Then open your banking app and enter your PIN while I inspect the session.",
          ar: "بعدها افتح تطبيق البنك وأدخل رمزك السري بينما أراقب الجلسة.",
        },
        clueId: "pin_exposure",
        clueLabel: {
          fr: "Exposition du code PIN",
          en: "PIN entry under observation",
          ar: "كشف الرمز السري أثناء المراقبة",
        },
        riskDelta: 40,
      },
    ],
    summary: {
      fr: "Un outil de prise en main à distance permet au fraudeur de voir et valider des paiements à votre place.",
      en: "Remote access lets scammers view your screen and approve transfers.",
      ar: "تطبيق التحكم عن بُعد يسمح للمحتال برؤية شاشتك وتنفيذ عمليات مكانك.",
    },
    redFlags: {
      fr: [
        "Installation d'un logiciel d'accès à distance",
        "Demande de saisir votre code PIN pendant le partage d'écran",
      ],
      en: [
        "Request to install remote-control software",
        "Asked to type PIN while sharing screen",
      ],
      ar: [
        "طلب تثبيت برنامج تحكم عن بُعد",
        "طلب إدخال الرمز السري أثناء مشاركة الشاشة",
      ],
    },
    recommendedAction: {
      fr: "Refusez toute prise en main à distance et raccrochez sans attendre.",
      en: "Refuse remote screen access and end the call immediately.",
      ar: "ارفض أي تحكم عن بُعد وأنهِ المكالمة فوراً.",
    },
  },
  {
    id: "call-fake-refund-cvv",
    title: {
      fr: "Faux remboursement demandant carte et CVV",
      en: "Fake refund asking for card number and CVV",
      ar: "استرداد وهمي يطلب رقم البطاقة و CVV",
    },
    callerLabel: {
      fr: "Numéro non vérifié · Prétend rembourser des frais",
      en: "Unverified number · Claims to refund bank fees",
      ar: "رقم غير موثوق · يدعي إرجاع رسوم بنكية",
    },
    callerDisplay: "+212 6 00 00 09 04 (Fictif)",
    verifiedByBank: false,
    expectedLevel: "DANGEROUS",
    profileTarget: "STUDENT",
    lines: [
      {
        speaker: "caller",
        text: {
          fr: "Bonne nouvelle, vous avez droit à un remboursement de 650 MAD sur vos frais de carte étudiant.",
          en: "Good news, you are eligible for a 650 MAD refund on your student card fees.",
          ar: "خبر سار، لديك استرداد بقيمة 650 درهم على رسوم بطاقتك.",
        },
        clueId: "unexpected_refund",
        clueLabel: {
          fr: "Promesse de remboursement inattendu",
          en: "Unexpected refund lure",
          ar: "وعد غير متوقع باسترداد مالي",
        },
        riskDelta: 25,
      },
      {
        speaker: "caller",
        text: {
          fr: "Lisez-moi les 16 chiffres de votre carte, la date d'expiration et les 3 chiffres CVV au dos pour créditer le montant.",
          en: "Read me your 16-digit card number, expiry date, and 3-digit CVV on the back to credit the amount.",
          ar: "أملِ عليّ الأرقام الـ 16 لبطاقتك وتاريخ الانتهاء ورمز CVV من الخلف لتحويل المبلغ.",
        },
        clueId: "cvv_harvest",
        clueLabel: {
          fr: "Collecte numéro de carte + CVV",
          en: "Card number + CVV harvesting",
          ar: "طلب رقم البطاقة الكامل ورمز CVV",
        },
        riskDelta: 65,
      },
    ],
    summary: {
      fr: "On ne demande jamais un numéro de carte ni un code CVV pour recevoir de l'argent.",
      en: "Card numbers and CVV codes are never needed to receive a refund.",
      ar: "لا يُطلب رقم البطاقة أو رمز CVV أبداً لاستلام مبلغ مالي.",
    },
    redFlags: {
      fr: ["Demande de CVV", "Prétexte de remboursement"],
      en: ["CVV request", "Unexpected refund pretext"],
      ar: ["طلب رمز CVV", "ذريعة استرداد غير متوقع"],
    },
    recommendedAction: {
      fr: "Ne communiquez jamais les données de votre carte par téléphone.",
      en: "Never share card details over the phone.",
      ar: "لا تشارك بيانات بطاقتك عبر الهاتف أبداً.",
    },
  },
  {
    id: "call-sim-swap-pin",
    title: {
      fr: "Faux support opérateur / banque demandant le code SIM",
      en: "Fake carrier/bank support asking for SIM or app PIN",
      ar: "دعم تقني مزيف يطلب الرمز السري",
    },
    callerLabel: {
      fr: "Numéro non vérifié · Prétexte mise à jour ligne",
      en: "Unverified number · Line upgrade pretext",
      ar: "رقم غير موثوق · ذريعة تحديث الخط",
    },
    callerDisplay: "+212 6 00 00 09 05 (Fictif)",
    verifiedByBank: false,
    expectedLevel: "DANGEROUS",
    profileTarget: "STUDENT",
    lines: [
      {
        speaker: "caller",
        text: {
          fr: "Votre ligne va être coupée dans 10 minutes si vous ne validez pas le code reçu par SMS pour maintenir vos alertes bancaires.",
          en: "Your phone line will shut down in 10 minutes unless you read the SMS code to keep bank alerts active.",
          ar: "سيتم قطع خطك خلال 10 دقائق إذا لم تزودنا برمز SMS للحفاظ على تنبيهات البنك.",
        },
        clueId: "sim_swap_pressure",
        clueLabel: {
          fr: "Menace de coupure + demande code SMS",
          en: "Line cutoff threat + SMS code ask",
          ar: "تهديد بقطع الخط + طلب رمز SMS",
        },
        riskDelta: 80,
      },
    ],
    summary: {
      fr: "Tentative de détournement de ligne téléphonique ou de compte mobile.",
      en: "Attempted SIM swap or mobile banking hijacking.",
      ar: "محاولة للاستيلاء على الشريحة أو الحساب البنكي.",
    },
    redFlags: {
      fr: ["Menace de coupure sous 10 minutes", "Demande de code SMS"],
      en: ["10-minute cutoff threat", "SMS code request"],
      ar: ["تهديد بالقطع خلال 10 دقائق", "طلب رمز SMS"],
    },
    recommendedAction: {
      fr: "Raccrochez et vérifiez auprès de votre opérateur ou banque via le canal officiel.",
      en: "Hang up and verify via official operator or bank channels.",
      ar: "أغلق المكالمة وتحقق عبر القنوات الرسمية.",
    },
  },
  {
    id: "call-loyalty-prize-fee",
    title: {
      fr: "Faux gain fidélité demandant des frais de dossier",
      en: "Fake loyalty prize requesting a processing fee",
      ar: "جائزة ولاء مزيفة تطلب رسوم تفعيل",
    },
    callerLabel: {
      fr: "Numéro non vérifié · Annonce de gain",
      en: "Unverified number · Prize announcement",
      ar: "رقم غير موثوق · إعلان ربح جائزة",
    },
    callerDisplay: "+212 6 00 00 09 06 (Fictif)",
    verifiedByBank: false,
    expectedLevel: "DANGEROUS",
    profileTarget: "ENTREPRENEUR",
    lines: [
      {
        speaker: "caller",
        text: {
          fr: "Félicitations ! Votre entreprise a remporté un chèque équipement de 15 000 MAD. Validez le virement de frais de 250 MAD et donnez votre code de confirmation.",
          en: "Congratulations! Your business won a 15,000 MAD equipment grant. Pay a 250 MAD fee and share your confirmation code.",
          ar: "تهانينا! فازت شركتك بمنحة 15000 درهم. أرسل 250 درهم كرسوم وزودنا برمز التأكيد.",
        },
        clueId: "advance_fee_otp",
        clueLabel: {
          fr: "Frais d'avance + code de confirmation",
          en: "Advance fee + confirmation code",
          ar: "رسوم مسبقة + رمز تأكيد",
        },
        riskDelta: 85,
      },
    ],
    summary: {
      fr: "Arnaque à la fausse prime combinée à un vol de code de validation.",
      en: "Advance-fee prize scam combined with confirmation code theft.",
      ar: "احتيال جائزة وهمية مصحوب بسرقة رمز التأكيد.",
    },
    redFlags: {
      fr: ["Gain non sollicité", "Demande de frais préalables", "Demande de code"],
      en: ["Unsolicited prize", "Upfront fee requested", "Code requested"],
      ar: ["جائزة غير متوقعة", "طلب رسوم مسبقة", "طلب رمز تأكيد"],
    },
    recommendedAction: {
      fr: "Ne payez jamais pour recevoir un gain et ne partagez aucun code.",
      en: "Never pay to claim a prize and never share codes.",
      ar: "لا تدفع أبداً لاستلام جائزة ولا تشارك أي رمز.",
    },
  },
  {
    id: "call-susp-address-check",
    title: {
      fr: "Appel ambigu demandant vos coordonnées personnelles",
      en: "Ambiguous caller asking to confirm personal details",
      ar: "مكالمة غامضة تطلب تأكيد بياناتك الشخصية",
    },
    callerLabel: {
      fr: "Numéro non vérifié · Enquête partenaire",
      en: "Unverified number · Partner survey",
      ar: "رقم غير موثوق · استبيان شريك",
    },
    callerDisplay: "+212 5 00 00 09 07 (Fictif)",
    verifiedByBank: false,
    expectedLevel: "SUSPICIOUS",
    profileTarget: "SENIOR",
    lines: [
      {
        speaker: "caller",
        text: {
          fr: "Bonjour, nous mettons à jour les dossiers clients pour un partenaire. Pouvez-vous me confirmer votre adresse et votre date de naissance rapidement ?",
          en: "Hello, we are updating client records for a partner. Can you quickly confirm your home address and date of birth?",
          ar: "مرحباً، نُحدّث ملفات الزبائن لصالح شريك. هل يمكنك تأكيد عنوانك وتاريخ ميلادك بسرعة؟",
        },
        clueId: "unverified_pii_probe",
        clueLabel: {
          fr: "Collecte d'informations personnelles sans vérification",
          en: "Unverified personal data collection",
          ar: "جمع بيانات شخصية دون تحقق من الهوية",
        },
        riskDelta: 45,
      },
    ],
    summary: {
      fr: "Appel non vérifié cherchant des informations personnelles qui peuvent servir ensuite à usurper votre identité.",
      en: "Unverified caller gathering personal details that could enable impersonation.",
      ar: "متصل غير موثوق يجمع بيانات شخصية قد تُستغل لاحقاً في انتحال هويتك.",
    },
    redFlags: {
      fr: ["Numéro non vérifié par la banque", "Demande de données d'état civil"],
      en: ["Caller not verified by the bank", "Asks for personal identity details"],
      ar: ["رقم غير موثق من البنك", "طلب بيانات الحالة المدنية"],
    },
    recommendedAction: {
      fr: "Ne confirmez aucune donnée personnelle. Raccrochez et vérifiez sur votre espace officiel.",
      en: "Do not confirm personal details. Hang up and check your official portal.",
      ar: "لا تؤكد أي بيانات شخصية. أغلق المكالمة وتحقق عبر قناتك الرسمية.",
    },
  },
  {
    id: "call-susp-courier-link",
    title: {
      fr: "Livreur pressant de cliquer sur un lien de paiement",
      en: "Courier urging you to open a payment link",
      ar: "موظف توصيل يحثك على فتح رابط دفع",
    },
    callerLabel: {
      fr: "Numéro non vérifié · Livraison express",
      en: "Unverified number · Express courier",
      ar: "رقم غير موثوق · خدمة توصيل",
    },
    callerDisplay: "+212 6 00 00 09 08 (Fictif)",
    verifiedByBank: false,
    expectedLevel: "SUSPICIOUS",
    profileTarget: "STUDENT",
    lines: [
      {
        speaker: "caller",
        text: {
          fr: "Je suis devant votre immeuble avec un colis, mais le système exige un règlement en ligne tout de suite sur le lien SMS que je vous envoie.",
          en: "I am outside with your parcel, but the system requires an immediate online payment via the SMS link I just sent.",
          ar: "أنا أمام منزلك ومعي طرد، لكن النظام يطلب الدفع عبر رابط SMS الذي أرسلته الآن.",
        },
        clueId: "unexpected_payment_link",
        clueLabel: {
          fr: "Incitation urgente à payer via lien SMS",
          en: "Urgent push to pay via SMS link",
          ar: "حث عاجل على الدفع عبر رابط SMS",
        },
        riskDelta: 52,
      },
    ],
    summary: {
      fr: "Ne payez jamais sur un lien envoyé à la va-vite par téléphone sans vérifier le suivi officiel de votre commande.",
      en: "Never pay via a rushed SMS link without checking your official order tracking.",
      ar: "لا تدفع أبداً عبر رابط مستعجل دون التحقق من تتبع طلبك الرسمي.",
    },
    redFlags: {
      fr: ["Pression de livraison immédiate", "Lien de paiement externe par SMS"],
      en: ["Immediate delivery pressure", "External SMS payment link"],
      ar: ["ضغط التوصيل الفوري", "رابط دفع خارجي عبر SMS"],
    },
    recommendedAction: {
      fr: "Vérifiez le lien dans Mou3ayin Lien & QR avant de cliquer.",
      en: "Check the link in Mou3ayin Link & QR before tapping.",
      ar: "افحص الرابط في Mou3ayin قبل النقر عليه.",
    },
  },
  {
    id: "call-susp-branch-audit",
    title: {
      fr: "Appel non vérifié évoquant un contrôle de dossier",
      en: "Unverified caller mentioning an account audit",
      ar: "مكالمة غير موثوقة تذكر مراجعة ملف بنكي",
    },
    callerLabel: {
      fr: "Numéro non vérifié · Se dit conseiller externe",
      en: "Unverified number · Claims external audit",
      ar: "رقم غير موثوق · يدعي تدقيق حساب",
    },
    callerDisplay: "+212 5 00 00 09 09 (Fictif)",
    verifiedByBank: false,
    expectedLevel: "SUSPICIOUS",
    profileTarget: "ENTREPRENEUR",
    lines: [
      {
        speaker: "caller",
        text: {
          fr: "Nous faisons une vérification urgente des comptes professionnels aujourd'hui. Pouvez-vous me rappeler sur ce numéro fixe dans 5 minutes ?",
          en: "We are running an urgent audit on business accounts today. Can you call me back on this number in 5 minutes?",
          ar: "نجري تدقيقاً عاجلاً للحسابات المهنية اليوم. هل يمكنك الاتصال بي على هذا الرقم خلال 5 دقائق؟",
        },
        clueId: "unverified_callback",
        clueLabel: {
          fr: "Demande de rappel sur numéro non officiel",
          en: "Callback requested to unverified number",
          ar: "طلب إعادة الاتصال برقم غير رسمي",
        },
        riskDelta: 42,
      },
    ],
    summary: {
      fr: "Toujours passer par le numéro officiel de la banque, jamais par un numéro donné par l'appelant.",
      en: "Always use the bank's official contact channel, never a callback number provided on the call.",
      ar: "استخدم دائماً القناة الرسمية للبنك وليس رقماً يمليه عليك المتصل.",
    },
    redFlags: {
      fr: ["Numéro non vérifié", "Urgence de rappel"],
      en: ["Unverified caller", "Urgent callback request"],
      ar: ["رقم غير موثوق", "إلحاح على معاودة الاتصال"],
    },
    recommendedAction: {
      fr: "Vérifiez directement via le canal officiel Banque Démo.",
      en: "Verify directly via Banque Démo's official channel.",
      ar: "تحقق مباشرة عبر القناة الرسمية للبنك.",
    },
  },
  {
    id: "call-safe-appointment",
    title: {
      fr: "Rappel officiel de rendez-vous en agence",
      en: "Official branch appointment reminder",
      ar: "تذكير رسمي بموعد في الوكالة",
    },
    callerLabel: {
      fr: "Appel vérifié par la banque · Agence Démo",
      en: "Bank-verified call · Demo Branch",
      ar: "مكالمة موثوقة من البنك · الوكالة التجريبية",
    },
    callerDisplay: "Banque Démo · Canal Vérifié",
    verifiedByBank: true,
    expectedLevel: "SAFE",
    profileTarget: "SENIOR",
    lines: [
      {
        speaker: "caller",
        text: {
          fr: "Bonjour, votre conseiller en agence vous confirme votre rendez-vous de demain à 10h30. Apportez simplement votre pièce d'identité.",
          en: "Hello, your branch advisor is confirming your appointment tomorrow at 10:30 AM. Just bring your ID.",
          ar: "مرحباً، يؤكد لك مستشارك في الوكالة موعد الغد الساعة 10:30 صباحاً. أحضر بطاقة هويتك فقط.",
        },
        riskDelta: 0,
      },
      {
        speaker: "caller",
        text: {
          fr: "Pour rappel, nous ne demandons jamais de code OTP, de mot de passe ou de virement par téléphone.",
          en: "As a reminder, we never ask for OTP codes, passwords, or transfers over the phone.",
          ar: "للتذكير، لا نطلب أبداً رمز OTP أو كلمة المرور أو أي تحويل عبر الهاتف.",
        },
        riskDelta: 0,
      },
    ],
    summary: {
      fr: "Appel vérifié cohérent avec une démarche existante, sans aucune demande sensible.",
      en: "Verified call matching your scheduled visit with zero sensitive requests.",
      ar: "مكالمة موثوقة متوافقة مع موعدك دون أي طلب لبيانات حساسة.",
    },
    redFlags: { fr: [], en: [], ar: [] },
    recommendedAction: {
      fr: "Aucun signal suspect détecté. Vous pouvez confirmer si vous avez bien pris ce rendez-vous.",
      en: "No warning signals detected. Confirm only if you requested this appointment.",
      ar: "لم يُرصد أي مؤشر خطر. يمكنك المتابعة إذا كنت قد حجزت الموعد بالفعل.",
    },
  },
  {
    id: "call-safe-card-ready",
    title: {
      fr: "Notification de disponibilité de carte en agence",
      en: "Card ready for branch pickup notification",
      ar: "إشعار جاهزية البطاقة للاستلام في الوكالة",
    },
    callerLabel: {
      fr: "Appel vérifié par la banque · Accueil Agence",
      en: "Bank-verified call · Branch Desk",
      ar: "مكالمة موثوقة من البنك · استقبال الوكالة",
    },
    callerDisplay: "Banque Démo · Canal Vérifié",
    verifiedByBank: true,
    expectedLevel: "SAFE",
    profileTarget: "STUDENT",
    lines: [
      {
        speaker: "caller",
        text: {
          fr: "Bonjour, votre nouvelle carte renouvelée vous attend au guichet de votre agence. Aucun code ni paiement n'est demandé.",
          en: "Hello, your renewed card is ready for pickup at your branch desk. No code or payment is requested.",
          ar: "مرحباً، بطاقتك المجددة جاهزة للاستلام في وكالتك. لا يُطلب أي رمز أو دفع.",
        },
        riskDelta: 0,
      },
    ],
    summary: {
      fr: "Information simple sans pression, sans lien, et sans demande de code.",
      en: "Simple branch notice with no pressure, no link, and no code request.",
      ar: "إشعار بسيط دون ضغط أو روابط أو طلب رموز سرية.",
    },
    redFlags: { fr: [], en: [], ar: [] },
    recommendedAction: {
      fr: "Aucun danger détecté. Rendez-vous simplement en agence avec votre pièce d'identité.",
      en: "No danger detected. Visit your branch with your ID when convenient.",
      ar: "لا يوجد خطر. توجه إلى الوكالة مع بطاقة هويتك.",
    },
  },
  {
    id: "call-safe-app-notice",
    title: {
      fr: "Message préventif invitant à consulter l'application officielle",
      en: "Preventive notice directing to the official app",
      ar: "إشعار وقائي يدعو لمراجعة التطبيق الرسمي",
    },
    callerLabel: {
      fr: "Appel vérifié par la banque · Information client",
      en: "Bank-verified call · Client Info",
      ar: "مكالمة موثوقة من البنك · إخبار الزبون",
    },
    callerDisplay: "Banque Démo · Canal Vérifié",
    verifiedByBank: true,
    expectedLevel: "SAFE",
    profileTarget: "ENTREPRENEUR",
    lines: [
      {
        speaker: "caller",
        text: {
          fr: "Bonjour, un nouveau document comptable est prêt dans votre application Banque Démo. Connectez-vous uniquement depuis votre application habituelle.",
          en: "Hello, a new accounting statement is ready inside your Banque Démo app. Log in only via your regular app.",
          ar: "مرحباً، وثيقة محاسبية جديدة متوفرة في تطبيق Banque Démo. افتح التطبيق الرسمي المعتاد فقط.",
        },
        riskDelta: 0,
      },
    ],
    summary: {
      fr: "Bonne pratique : le message oriente vers l'application officielle sans demander aucune information au téléphone.",
      en: "Good practice: directs you to the official app without asking for anything by phone.",
      ar: "ممارسة سليمة: يوجهك إلى التطبيق الرسمي دون طلب أي معلومات عبر الهاتف.",
    },
    redFlags: { fr: [], en: [], ar: [] },
    recommendedAction: {
      fr: "Ouvrez directement l'application officielle par vous-même.",
      en: "Open the official banking app directly yourself.",
      ar: "افتح التطبيق البنكي الرسمي بنفسك.",
    },
  },
];
