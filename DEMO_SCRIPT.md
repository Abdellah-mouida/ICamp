# Keno — 3-Minute iCamp Jury Demo Script

**Target Duration:** 3 minutes (180 seconds)  
**Product:** **Keno** — *"La pause qui vous protège."* · *"Un doute ? Vérifiez avant d'agir."* (Team 15 · Innovation Camp)  
**Fastest live path:** Open `/fr/demo/jury` (full-screen guided mode with keyboard controls: `←` / `→` / `Space`, `N` speaker notes, `R` reset, `F` fullscreen, 100% offline-resilient via golden fixtures).

---

## 0:00 – 0:25 · The Problem, Hero & Pitch (`/fr` or Jury Step 1)
1. Point out the **Keno** mark (blue protection circle + bright yellow pause dot), **Fondation Attijariwafa bank**, **INJAZ Maroc**, **Innovation Camp · iCamp** sponsors, and the **"Démo, données fictives"** badge.
2. Frame the challenge: banking scams succeed in under 90 seconds by exploiting **urgency, fear, or trust** before the user stops to think.
3. Introduce **Keno**: a human-in-the-loop AI assistant inside **Banque Démo** that inserts a **calm moment of reflection** right before the mistake.

## 0:25 – 0:50 · Live SMS Clue Detection + Keno Link Rouge (Jury Step 2 or `/fr`)
1. Show the fictional SMS: *"Votre compte sera bloqué dans 24h, cliquez sur https://banqve-demo.example/connexion-urgente"*.
2. Clues highlight one by one (**Urgence**, **Lookalike `banqve`**, **Lien non officiel**), **Keno Link & QR** turns **Rouge** (`>= 70`), and the **STOP → VÉRIFIER → SIGNALER** panel appears.
3. Emphasize SSRF safety: **Keno never opens or fetches submitted URLs.**

## 0:50 – 1:15 · QR Code Ambigu → Orange (Jury Step 3 or `/fr/keno-link`)
1. Scan/select the shortened QR payload (`https://bit.ly/promo-banque-demo`).
2. **Keno Link & QR** turns **Orange** (`30–69`): not automatically malicious, but obfuscated — pause and verify through the official channel before opening.

## 1:15 – 1:50 · Keno Call Simulation (`/fr/keno-call` or Jury Step 4)
1. Play the scripted fake-advisor call inside the `PhoneFrame` (*"Numéro non vérifié"* — clearly labeled **Simulation**, prototype of the mobile banking app).
2. As the caller demands an SMS OTP code, the risk meter spikes and dims the screen behind the high-contrast alert: **"Ne communiquez jamais votre code"** with **Raccrocher / Signaler / Contacter la banque**.

## 1:50 – 2:30 · Keno Pause & Human-in-the-Loop (`/fr/keno-pause` or Jury Step 5)
1. Show a transfer of **4 800 MAD** under pressure (new beneficiary + active call + urgency).
2. The UI dims/blurs behind **PauseCard**, showing why Keno paused the action and letting the human choose (**J'annule / Vérifier par le canal officiel / Signaler / Je continue** after the pause).
3. Highlight the optional simulated step-up (**Face ID** + `SubtleCrypto` hashed device fingerprint) and **Scenario Director** (*Mode test*) inside `/fr/bank`.

## 2:30 – 3:00 · Principles, Limits & Team 15 (Jury Steps 6–8 or `/fr/projet`)
1. Recap **STOP → VÉRIFIER → SIGNALER** and read the two mandatory sentences:
   - *"L'IA apporte une aide à la vigilance ; elle ne garantit pas qu'un message est sûr."*
   - *"La banque ne vous demandera jamais votre code confidentiel."*
2. Mention resilience (PII redaction before Gemini, non-downgrade RED rule, key rotation, instant offline golden fallback) and thank **INJAZ Maroc**, **Fondation Attijariwafa bank**, and **Team 15**.
