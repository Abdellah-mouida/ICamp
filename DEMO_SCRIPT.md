# Wafa Shield — 3-Minute iCamp Jury Demo Script

**Target Duration:** 3 minutes (180 seconds)  
**Languages available live:** French (`FR`, default), English (`EN`), Arabic (`AR` RTL)  
**Opening line:** *"Every banking scam works in under 90 seconds by pushing the customer to act before thinking. Wafa Shield puts an AI pause-and-verify reflex right inside the banking experience."*

---

## 0:00 – 0:30 · The Problem & Public Landing (`/fr`)
1. Open `/fr`. Highlight the **Fondation Attijariwafa bank**, **INZAJ**, and **iCamp** sponsor bar and the persistent **"Démo / données fictives"** badge.
2. Scroll briefly through the **Problem** (90-second manipulation timeline) and **Solution** (**Arrêter → Vérifier → Signaler**).
3. Scroll to the **Live Mini-Demo** on the landing page:
   - Click the **"Code OTP par téléphone"** example chip.
   - Click **Analyze**: point out the animated risk gauge (`Dangerous`), detected red flags, PII redaction (codes/phones masked before leaving the server), and the **STOP → VERIFY → REPORT** panel.

## 0:30 – 1:15 · Virtual Bank & Transaction Guard Red Flow (`/fr/login` → `/fr/transfer`)
1. Click **"Essayer la démo"** → pick the **Student** or **Retiree** fictional persona (passwordless 1-click demo login).
2. Show the **Dashboard**: animated balances, flip the virtual demo card, point out the **Security Score** ring and flagged suspicious transaction.
3. Click **Virement (`/fr/transfer`)**:
   - Select a **new beneficiary** (`isNew`), enter **`4500` MAD**, enter reason `"Facture urgente"`.
   - Toggle the social-engineering context chips: **"Quelqu'un m'a appelé"**, **"On m'a demandé de me dépêcher"**, and **"On m'a demandé un code"**.
   - Submit to trigger the **Red Verdict**: show the **60-second cooling-off countdown** (Proceed button disabled), plain-language reasons, and the **STOP → VERIFY → REPORT** actions.
   - Click **"Annuler le virement"** or **"Signaler"** to earn **+2 / +4 Security Score** points immediately.

## 1:15 – 2:00 · Scam Analyzer & AI Coach (`/fr/shield` → `/fr/coach`)
1. Open **Scam Shield (`/fr/shield`)**:
   - Paste a suspicious Moroccan-style WhatsApp or SMS message (or upload a screenshot to show Gemini Vision).
   - Point out the **highlighted red-flag phrases**, **"Do NOT" list**, and **Ask the Coach** button.
2. Click **"Demander au Coach"** (`/fr/coach`):
   - Show the streaming response pre-loaded with the last analysis context, empathetic non-blaming tone, and `OFFICIAL_BANK_CONTACT_URL` (no hallucinated phone numbers).
   - Switch to **"Mode Jeu de rôle (Escroc)"** for 10 seconds to demonstrate interactive refusal training.

## 2:00 – 2:40 · Anti-Scam Academy & Reports (`/fr/academy` → `/fr/reports`)
1. Open **Académie (`/fr/academy`)**:
   - Answer 1–2 Moroccan-inspired scenarios (e.g., fake delivery fee or legitimate 3D-Secure SMS).
   - Show instant feedback, XP/level progress, badge unlock confetti, and Security Score update.
2. Open **Signalements (`/fr/reports`)**:
   - Show the saved analyses & reports history, open the detail drawer, and highlight **Export PDF**.
   - Quickly toggle the language switcher to **العربية (`AR`)** to prove full **RTL** mirroring and `Cairo` typography.

## 2:40 – 3:00 · Architecture, Resilience & Team 15
1. Mention our **Zero-Crash AI Architecture**: PII redaction before Gemini, Zod schema validation, key rotation (`key-pool.ts`), and instant deterministic heuristic fallback if AI is offline or rate-limited.
2. Open the **Team 15** section (or `/fr/team/manage` if showing live CRUD) and thank **INZAJ** and **Fondation Attijariwafa bank**.
