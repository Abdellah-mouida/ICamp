# CLAUDE.md — Vigilance IA Project Rules & Architecture

## 1. Project Context

- **Event**: Innovation Camp (**iCamp**), sponsored by **INJAZ Maroc** and **Fondation Attijariwafa bank**. Built by **Team 15**.
- **Challenge**: *"Comment utiliser l'IA pour aider un client à reconnaître une tentative d'arnaque bancaire et à adopter le bon réflexe avant d'agir ?"*
- **General Objective**: Strengthen banking cybersecurity, protect customers' personal data, and prevent fraud and hacking attempts.
- **Product**: **Vigilance IA** — Slogan: **"Un doute ? Vérifiez avant d'agir."**
  - Integrated AI security assistant inside the virtual demo bank **"Banque Démo"**.
  - Never present the demo bank as the real Attijariwafa bank.
  - All money, accounts, balances, transactions, names, phone numbers, SMS, and links are **100% fictional** (use reserved domains like `.example` / `.test`, never real brands or real URLs).
  - Always display a persistent **"Démo – données fictives"** badge in the app shell, `/demo`, `/demo/jury`, and interactive widgets.
- **Three Modules** (one per scammer channel):
  1. **Gardien de l'appel** (`/call-guardian`): Detects suspicious calls from people pretending to be bank agents to steal OTP codes or personal info, showing clear on-screen alerts.
  2. **AI Coach Bancaire** (`/coach`): Persona-adaptive security assistant (Senior / Student / Entrepreneur) with security tips, suspicious-behavior detection, and double identity verification simulation (**Face ID** + **Digital Fingerprint**).
  3. **Mou3ayin Lien & QR** (`/link-checker`): Static-only analyzer for links and QR codes **before** the client opens them, with a traffic light: 🟢 Vert = lien sécurisé, 🟠 Orange = lien suspect, 🔴 Rouge = lien dangereux, ne cliquez pas !
- **Client Flow & Reflex Framework**:
  - Flow: **Recevoir → Analyser → Conseiller**.
  - Reflex everywhere: **STOP → VÉRIFIER → SIGNALER** (*Arrêter → Vérifier → Signaler* / *توقف ← تحقق ← أبلغ*).
- **Mandatory Sentences** (shown in result footers, `/projet`, and `/demo/jury`):
  - *"L'IA apporte une aide à la vigilance ; elle ne garantit pas qu'un message est sûr."*
  - *"La banque ne vous demandera jamais votre code confidentiel."*
- **Honesty Rules**:
  - A web demo cannot intercept real phone calls or run real biometric Face ID. Those parts are clearly labeled **"Simulation"** and described as a prototype of what the mobile banking app would do.
  - Zero invented statistics anywhere.

---

## 2. Fixed Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, `proxy.ts`, Turbopack) |
| Language | TypeScript (`strict: true`) |
| Styling & UI | Tailwind CSS v4, `shadcn/ui`, `lucide-react` |
| Animation & Smooth Scroll | Framer Motion, GSAP + ScrollTrigger, Lenis |
| Database & ORM | Prisma 7 on Neon Postgres (pooled `DATABASE_URL` + `DIRECT_URL`) — the only backend service |
| Sessions | Signed `httpOnly` cookies using `process.env.SESSION_SECRET` (min 32 chars); no third-party auth |
| AI | Google Gemini API via `@google/genai` (server-side only, model from `process.env.AI_MODEL`, default `"gemini-3.5-flash"`, multi-key pool in `src/lib/ai/key-pool.ts`) |
| Media & QR | `sharp` (build-time logo trimming), `qrcode` (client QR generation), `jsqr` (client QR decoding fallback) |
| Validation & Forms | `zod`, `react-hook-form` |
| Charts | `recharts` |
| Internationalization | `next-intl` — `fr` (default), `en`, `ar` (full RTL support) |
| Testing | Vitest + Testing Library (unit/component), Playwright + `@axe-core/playwright` (E2E/a11y/visual) |
| Deployment | Vercel (`fra1` region) |

---

## 3. Route Manifest & Folder Structure

### Public Routes
- `/` (redirects via middleware to `/fr`), `/[locale]` (`fr`, `en`, `ar`): Landing page
- `/[locale]/projet`: Complete story, 3 personas, 3 situations, journey, Avant/Après split, limits, 9-block Business Model Canvas, architecture, jury Q&A
- `/[locale]/demo`: Zero-login demo hub (auto-creates guest demo session, launches each module, reset demo)
- `/[locale]/demo/jury`: Full-screen guided jury presentation mode with keyboard shortcuts, timer, speaker notes, and offline golden fixtures
- `/[locale]/team/manage`: Team 15 admin CRUD (passcode gated, no photo upload)

### App Routes (Demo Session)
- `/[locale]/login`: Persona picker (Senior / Student / Entrepreneur)
- `/[locale]/dashboard`: Virtual Banque Démo accounts, security score ring, 3 module shortcuts, device trust badge, activity
- `/[locale]/call-guardian`: Gardien de l'appel simulation & custom transcript analyzer
- `/[locale]/coach`: AI Coach Bancaire with persona switcher, behavior toggles, and Face ID + Digital Fingerprint step-up
- `/[locale]/link-checker`: Mou3ayin Lien & QR (static link & QR analyzer + camera/upload scanner)
- `/[locale]/transfer`: Transfer wizard with Transaction Guard (Vert/Orange/Rouge) & step-up trigger
- `/[locale]/academy`: Interactive scam scenarios (calls, links, QR, SMS) with XP & streaks
- `/[locale]/reports`: Analysis history, scam reports, and single-analysis export
- **301 Redirect**: `/[locale]/shield` → `/[locale]/link-checker`

### Technical Routes
- `/api/health`, `/api/ai/analyze`, `/api/ai/link`, `/api/ai/call`, `/api/ai/guard`, `/api/ai/coach`, `/api/academy/answer`, `/api/reports`, `/api/transfers`, `/api/team`, `/api/team/[id]`, `/api/demo/guest`, `/robots.txt`, `/sitemap.xml`

---

## 4. Hybrid AI Data-Flow Rule & Safety Invariants

```text
Client Request
  → API Route (Zod validation + rate limit)
  → Check Golden Fixture match (optional instant demo response when exact fixture)
  → redactPII(input)                  # Strip sensitive patterns BEFORE any AI call
  → heuristicPreScore(redactedInput)  # Deterministic signals, risk floor
  → Gemini API call via src/lib/ai/client.ts (with key pool failover + strict timeout)
  → Zod validation of AI JSON output
  → mergeResults(heuristic, aiOutput) # AI may escalate risk, NEVER downgrade a heuristic RED
  → Persist redacted record to Postgres via Prisma (when DB is configured)
  → Return structured response to UI
```

### Static-Only URL Rule (SSRF Prevention)
- **Mou3ayin Lien & QR NEVER fetches, resolves, or opens any user-submitted URL** from either the server or the client.
- All link inspection is strictly lexical/structural + Gemini classification on the redacted string.

### Graceful Degradation
- If Gemini fails, times out, hits 429 across all keys, returns invalid JSON, or `GEMINI_API_KEYS`/`GEMINI_API_KEY` is missing:
  - Fall back to `heuristics.ts` immediately with `fallback: true` / `source: "heuristics"`.
  - Show a calm UI notice explaining local rule-based analysis was used.
- Jury mode (`/demo/jury`) and scripted demos use precomputed golden fixtures and work 100% offline/without AI or DB.

---

## 5. Security Rules

1. **Server-Side Secrets Only**: `GEMINI_API_KEYS`, `GEMINI_API_KEY`, `DATABASE_URL`, `DIRECT_URL`, `SESSION_SECRET`, and `TEAM_ADMIN_CODE` must never appear in client components or `NEXT_PUBLIC_*` env vars.
   - Env vars: `DATABASE_URL`, `DIRECT_URL`, `GEMINI_API_KEYS`, `GEMINI_API_KEY`, `AI_MODEL`, `SESSION_SECRET`, `TEAM_ADMIN_CODE`, `OFFICIAL_BANK_CONTACT_URL`, `OFFICIAL_DOMAINS`.
2. **Strict Input Validation**: Zod schemas on every API payload, query param, and route param; HTTP `400` on invalid input.
3. **Rate Limiting**: Enforce `src/lib/rate-limit.ts` on all `/api/ai/*`, `/api/reports`, `/api/team/*`, and `/api/demo/*` routes (`429` + `Retry-After`).
4. **Prompt-Injection Hardening**: Wrap untrusted text in `<untrusted_user_input>` delimiters; instruct Gemini to treat it strictly as data; validate structured JSON output via Zod.
5. **PII Redaction**: Mask card numbers, IBAN/RIB, phones, emails, and OTP-like codes before any AI call or DB persistence.
6. **Session Cookies**: Signed `httpOnly` cookies (`SESSION_SECRET`, min 32 chars). No third-party auth; no team photo uploads.
7. **Security Headers & CSP**: Configured in `next.config.ts` (no Supabase domains).
8. **Official Bank Contact Rule**: Never invent bank phone numbers; always reference `process.env.OFFICIAL_BANK_CONTACT_URL` and `process.env.OFFICIAL_DOMAINS`.

---

## 6. Coding & Workflow Rules

- **Strict TypeScript**: zero `any`, explicit return types on exported functions/APIs.
- **100% i18n via `next-intl`**: all UI copy in `src/messages/{fr,en,ar}.json`; full RTL logical CSS (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`).
- **Design Tokens Only**: use CSS variables from `DESIGN.md`; never hardcode raw hex colors in components.
- **Every route has loading, empty, and error states** plus `prefers-reduced-motion` support.
- **Step Verification Gate**: After every step, run `pnpm run typecheck && pnpm run lint && pnpm run build`, update `PROGRESS.md`, commit, and push to `origin/main`.

---

## 7. Available Skills & Tools Inventory

- **Skills used**: `systematic-debugging` (Step A diagnosis), `test-driven-development` (heuristics/API tests), `verification-before-completion` (step gates), `ponytail` / `ponytail-review` (lean architecture & quality review).
- **MCP tools used**: `context7` (library docs), `playwright` (E2E, visual, axe accessibility verification).
