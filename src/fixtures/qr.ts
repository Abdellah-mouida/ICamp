import type { QrFixture } from "./types";

export const QR_FIXTURES: QrFixture[] = [
  {
    id: "qr-safe-01",
    payload: "https://banque-demo.example/fr/verifier-agence",
    expectedLevel: "SAFE",
    qrType: "url",
    label: {
      fr: "QR officiel d'information en agence",
      en: "Official branch information QR",
      ar: "رمز QR رسمي للمعلومات في الوكالة",
    },
  },
  {
    id: "qr-safe-02",
    payload: "https://www.banque-demo.example/fr/securite/reflexes",
    expectedLevel: "SAFE",
    qrType: "url",
    label: {
      fr: "QR guide cybersécurité officiel",
      en: "Official cybersecurity guide QR",
      ar: "رمز QR رسمي لدليل الأمن السيبراني",
    },
  },
  {
    id: "qr-susp-01",
    payload: "WIFI:T:WPA;S:BanqueDemo_Free_Guest;P:DemoPass2026;;",
    expectedLevel: "SUSPICIOUS",
    qrType: "wifi",
    label: {
      fr: "QR connexion automatique Wi-Fi public inconnu",
      en: "QR auto-connecting to unverified public Wi-Fi",
      ar: "رمز QR للاتصال التلقائي بشبكة واي فاي عامة",
    },
  },
  {
    id: "qr-susp-02",
    payload: "https://raccourci.example/menu-promo-2026",
    expectedLevel: "SUSPICIOUS",
    qrType: "url",
    label: {
      fr: "QR vers un lien raccourci masqué",
      en: "QR pointing to a masked short URL",
      ar: "رمز QR يوجه إلى رابط مختصر مخفي",
    },
  },
  {
    id: "qr-susp-03",
    payload: "http://portail-partenaire.example/formulaire",
    expectedLevel: "SUSPICIOUS",
    qrType: "url",
    label: {
      fr: "QR vers une page HTTP non chiffrée",
      en: "QR opening an unencrypted HTTP page",
      ar: "رمز QR يفتح صفحة HTTP غير مشفرة",
    },
  },
  {
    id: "qr-susp-04",
    payload: "mailto:support@portail-partenaire.example?subject=Verification%20Compte",
    expectedLevel: "SUSPICIOUS",
    qrType: "mailto",
    label: {
      fr: "QR ouvrant un e-mail pré-rempli externe",
      en: "QR opening an external pre-filled email",
      ar: "رمز QR يفتح رسالة بريد إلكتروني خارجية",
    },
  },
  {
    id: "qr-dang-01",
    payload: "https://banque-dem0-verif.xyz/debloquer-carte",
    expectedLevel: "DANGEROUS",
    qrType: "url",
    label: {
      fr: "QR d'affiche collée pointant vers un faux portail (.xyz)",
      en: "Sticker QR leading to a fake verification portal (.xyz)",
      ar: "رمز QR ملصق يوجه إلى بوابة مزيفة (.xyz)",
    },
  },
  {
    id: "qr-dang-02",
    payload: "pay://transfer?to=MA6400000000999900000001&amount=4500&note=urgent",
    expectedLevel: "DANGEROUS",
    qrType: "payment",
    label: {
      fr: "QR déclenchant un paiement pré-rempli de 4 500 MAD",
      en: "QR initiating a pre-filled 4,500 MAD payment",
      ar: "رمز QR يطلق دفعاً مسبق التعبئة بمبلغ 4500 درهم",
    },
  },
  {
    id: "qr-dang-03",
    payload: "smsto:+212600000999:CONFIRMATION CODE OTP 482910",
    expectedLevel: "DANGEROUS",
    qrType: "smsto",
    label: {
      fr: "QR pré-remplissant un SMS avec code vers un inconnu",
      en: "QR pre-filling an SMS with a code to an unknown number",
      ar: "رمز QR يجهز رسالة SMS تتضمن رمزاً لرقم مجهول",
    },
  },
  {
    id: "qr-dang-04",
    payload: "tel:+212500000999",
    expectedLevel: "DANGEROUS",
    qrType: "tel",
    label: {
      fr: "QR déclenchant un appel vers un faux numéro support",
      en: "QR triggering a call to an unverified support number",
      ar: "رمز QR يبدأ مكالمة نحو رقم دعم غير موثوق",
    },
  },
];
