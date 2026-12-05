# Vigilance IA — 3-Minute iCamp Jury Demo Script

**Target Duration:** 3 minutes (180 seconds)  
**Product:** **Vigilance IA** — *"Un doute ? Vérifiez avant d'agir."* (Team 15 · iCamp)  
**Fastest live path:** Open `/fr/demo/jury` (full-screen guided mode with keyboard controls: `←` / `→` / `Space`, `N` speaker notes, `R` reset, `F` fullscreen, 100% offline-resilient via golden fixtures).

---

## 0:00 – 0:25 · The Problem & Hero (`/fr` or Jury Step 1)
1. Show **Fondation Attijariwafa bank**, **INJAZ Maroc**, and **Innovation Camp · iCamp** sponsor bar + **"Démo – données fictives"** badge.
2. State the challenge: banking scams succeed in under 90 seconds by creating panic before the customer verifies.
3. Introduce **Vigilance IA**: one AI security companion inside the mobile banking app with 3 modules following **Recevoir → Analyser → Conseiller** and **STOP → VÉRIFIER → SIGNALER**.

## 0:25 – 0:50 · Live SMS Clue Detection (Jury Step 2 or `/fr`)
1. Show the fictional SMS: *"Votre compte sera bloqué dans 24h, cliquez sur le lien..."*
2. Clues highlight one by one (**Urgence**, **Menace**, **Lien non officiel**), the traffic light turns **Rouge**, and the **STOP → VÉRIFIER → SIGNALER** panel appears.

## 0:50 – 1:30 · Mou3ayin Lien & QR (`/fr/link-checker` or Jury Steps 3–4)
1. **Red Link**: Inspect `https://banqve-demo.example/connexion-urgente` — highlight the lookalike character (`v` instead of `u`) + urgency keywords. Traffic light turns **Rouge** (`>= 70`). Point out: *"Nous n'ouvrons jamais le lien"* (static-only SSRF-safe inspection).
2. **Orange QR**: Scan/select the ambiguous shortened QR payload (`https://bit.ly/promo-banque-demo`). Traffic light turns **Orange** (`30–69`).

## 1:30 – 2:00 · Gardien de l'appel (`/fr/call-guardian` or Jury Step 5)
1. Play the scripted fake-advisor call inside the `PhoneFrame` (*"Numéro non vérifié"* — clearly labeled **Simulation**).
2. As the caller demands an SMS OTP code, the live risk meter spikes and triggers the high-contrast overlay: **"Ne communiquez jamais votre code"** with **Raccrocher / Signaler / Contacter la banque**.

## 2:00 – 2:35 · AI Coach Bancaire & Double Verification (`/fr/coach` or Jury Step 6)
1. Switch persona to **Senior** (demonstrating +20% font scale and calmer plain-language alerts).
2. Toggle suspicious behavior (**Nouvel appareil** + **Appel en cours**) and launch the **Step-up** modal:
   - Step 1: **Face ID** *(Simulation)*
   - Step 2: **Digital Fingerprint** (`SubtleCrypto` SHA-256 hash comparison — toggle *"Simuler un nouvel appareil"* to show mismatch protection).

## 2:35 – 3:00 · 3 Golden Reflexes, Limits & Team 15 (Jury Steps 7–8 or `/fr/projet`)
1. Recap the **3 Réflexes d'or** + read the two mandatory transparency sentences:
   - *"L'IA apporte une aide à la vigilance ; elle ne garantit pas qu'un message est sûr."*
   - *"La banque ne vous demandera jamais votre code confidentiel."*
2. Mention resilience (PII redaction before Gemini, non-downgrade RED rule, key rotation, instant offline fallback) and thank **INJAZ Maroc**, **Fondation Attijariwafa bank**, and **Team 15**.
