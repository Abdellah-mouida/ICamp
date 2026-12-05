# CLAUDE.md — Keno Project Rules & Architecture

## 1. Project Context

- **Event**: Innovation Camp (**iCamp**), sponsored by **INJAZ Maroc** and **Fondation Attijariwafa bank**. Built by **Team 15**.
- **Challenge**: *"Comment utiliser l'IA pour aider un client à reconnaître une tentative d'arnaque bancaire et à adopter le bon réflexe avant d'agir ?"*
- **General Objective**: Strengthen banking cybersecurity, protect customers' personal data, and prevent fraud and hacking attempts.
- **Product**: **Keno** — Tagline: **"La pause qui vous protège."** · Secondary line: **"Un doute ? Vérifiez avant d'agir."**
  - Human-in-the-loop AI anti-scam assistant inside the virtual demo bank **"Banque Démo"**.
  - Keno never decides for the user: it creates a **moment of reflection at the critical instant** just before a high-pressure mistake, then the human chooses.
  - Never present the demo bank as the real Attijariwafa bank.
  - All money, accounts, balances, transactions, names, phone numbers, SMS, and links are **100% fictional** (use reserved domains like `.example` / `.test`, never real brands or real URLs).
  - Always display a persistent **"Démo, données fictives"** badge in the app shell, `/demo`, `/demo/jury`, and interactive widgets.
- **Three Key Moments**:
  1. **Keno Call** (`/keno-call`): Simulation of real-time vishing alerts during a suspicious call trying to extract OTP codes or remote access.
  2. **Keno Link & QR** (`/keno-link`): Static-only analyzer for links and QR codes **before** the user opens them, paired with a traffic light (🟢 Vert = Sécurisé, 🟠 Orange = Suspect, 🔴 Rouge = Dangereux).
  3. **Keno Pause** (`/keno-pause`, `/transfer`): Smart reflective pause before validating a sensitive transfer under pressure, with human-in-the-loop choice logging.
- **Client Flow & Reflex Framework**:
  - Flow: **Recevoir → Analyser → Conseiller** (pause then choose).
  - Reflex everywhere: **STOP → VÉRIFIER → SIGNALER** (*Arrêter → Vérifier → Signaler* / *توقف ← تحقق ← أبلغ*).
- **Mandatory Sentences** (shown in result footers, `/projet`, and `/demo/jury`):
  - *"L'IA apporte une aide à la vigilance ; elle ne garantit pas qu'un message est sûr."*
  - *"La banque ne vous demandera jamais votre code confidentiel."*
- **Honesty Rules**:
  - A web demo cannot intercept real phone calls or run real biometric Face ID. Call interception is clearly labeled **"Simulation"** and described as a prototype of what the mobile banking app would do.
  - Zero invented statistics anywhere.

---

## 2. Fixed Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, `src/proxy.ts`, Turbopack) |
| Runtime & React | Node.js 22 (`engines.node: "22.x"`), React 19, TypeScript (`strict: true`) |
| Styling & UI | Tailwind CSS v4, `shadcn/ui`, `lucide-react` |
| Animation & Smooth Scroll | Framer Motion, GSAP + ScrollTrigger (lazy-loaded), Lenis |
| Database & ORM | Prisma 7 on Neon Postgres (pooled `DATABASE_URL` + `DIRECT_URL`) — the only backend service |
| Sessions | Signed `httpOnly` cookies using `process.env.SESSION_SECRET` (min 32 chars); no third-party auth |
| AI | Google Gemini API via `@google/genai` (server-side only, model from `process.env.AI_MODEL`, default `"gemini-3.5-flash"`, multi-key pool in `src/lib/ai/key-pool.ts`) |
| Media & QR | `sharp` (logo trimming, color sampling, favicon/OG generation), `qrcode` (client QR generation), `jsqr` (client QR decoding fallback) |
| Validation & Forms | `zod`, `react-hook-form` |
| Charts | `recharts` |
| Internationalization | `next-intl` — `fr` (default), `en`, `ar` (full RTL support) |
| Testing | Vitest + Testing Library (unit/component), Playwright + `@axe-core/playwright` (E2E/a11y/visual) |
| Deployment | Vercel (`fra1` region) |

---

## 3. Route Manifest & Folder Structure

### Public Routes
- `/` (redirects via `src/proxy.ts` to `/fr`), `/[locale]` (`fr`, `en`, `ar`): Keno flagship dark-first landing page
- `/[locale]/projet`: Complete story, 3 personas, 3 situations, journey, Avant/Après split, limits & responsible use, 9-block Business Model Canvas, animated architecture, jury Q&A
- `/[locale]/demo`: Zero-login demo hub (auto-creates guest demo session, launches each module and `/bank`, reset demo)
- `/[locale]/demo/jury`: Full-screen guided jury presentation mode (`←`/`→`/`Space`, `N` notes, `R` reset, `F` fullscreen, 3-min timer, offline golden fixtures)
- `/[locale]/team/manage`: Team 15 admin CRUD (passcode gated)

### App Routes (Demo Session)
- `/[locale]/login`: Persona picker (Senior / Student / Entrepreneur)
- `/[locale]/bank`: Virtual **"Banque Démo"** dashboard with balances, spending chart, transactions, virtual card, Keno security score ring, **Keno protège** panel, and floating **Scenario Director** (*Mode test*)
- `/[locale]/keno-call`: **Keno Call** simulation (8 scripted scenarios + custom transcript analyzer)
- `/[locale]/keno-link`: **Keno Link & QR** (static link & QR analyzer + camera/upload scanner)
- `/[locale]/keno-pause`: **Keno Pause** interactive transfer-pause flow & pressure triggers
- `/[locale]/transfer`: Transfer wizard with Keno Pause integration & optional simulated step-up
- `/[locale]/ask`: **"Demander à Keno"** lightweight streaming persona-aware security chat & scammer role-play
- `/[locale]/academy`: Interactive scam scenarios (calls, links, QR, transfers) with XP & streaks
- `/[locale]/reports`: Analysis history (links, calls, pauses), scam reports, and export

### 301 Redirects (Legacy Routes)
- `/[locale]/shield` → `/[locale]/keno-link`
- `/[locale]/link-checker` → `/[locale]/keno-link`
- `/[locale]/call-guardian` → `/[locale]/keno-call`
- `/[locale]/coach` → `/[locale]/ask`
- `/[locale]/dashboard` → `/[locale]/bank`

### Technical Routes
- `/api/health`, `/api/ai/analyze`, `/api/ai/link`, `/api/ai/call`, `/api/ai/pause`, `/api/ai/coach`, `/api/academy/answer`, `/api/reports`, `/api/transfers`, `/api/team`, `/api/team/[id]`, `/api/demo/guest`, `/robots.txt`, `/sitemap.xml`

---

## 4. Hybrid AI Data-Flow Rule & Safety Invariants

```text
Client Request
  → API Route (Zod validation + rate limit)
  → Check Golden Fixture match (instant offline-safe demo response when exact fixture)
  → redactPII(input)                  # Strip sensitive patterns BEFORE any AI call
  → heuristicPreScore(redactedInput)  # Deterministic signals, risk floor
  → Gemini API call via src/lib/ai/client.ts (with key pool failover + strict timeout)
  → Zod validation of AI JSON output
  → mergeResults(heuristic, aiOutput) # AI may escalate risk, NEVER downgrade a heuristic DANGEROUS/RED
  → Persist redacted record to Postgres via Prisma (when DB is configured)
  → Return structured response to UI
```

### Static-Only URL Rule (SSRF Prevention)
- **Keno Link & QR NEVER fetches, resolves, or opens any user-submitted URL** from either the server or the client.
- All link inspection is strictly lexical/structural + Gemini classification on the redacted string.

### Graceful Degradation
- If Gemini fails, times out, hits 429 across all keys, returns invalid JSON, or `GEMINI_API_KEYS`/`GEMINI_API_KEY` is missing:
  - Fall back to `heuristics.ts` immediately with `fallback: true` / `source: "heuristics"`.
  - Show a calm UI notice explaining local rule-based analysis was used.
- Jury mode (`/demo/jury`) and scripted demos use precomputed golden fixtures and work 100% offline without AI or DB.

---

## 5. Security Rules

1. **Server-Side Secrets Only**: `GEMINI_API_KEYS`, `GEMINI_API_KEY`, `DATABASE_URL`, `DIRECT_URL`, `SESSION_SECRET`, and `TEAM_ADMIN_CODE` must never appear in client components or `NEXT_PUBLIC_*` env vars.
   - Env vars: `DATABASE_URL`, `DIRECT_URL`, `GEMINI_API_KEYS`, `GEMINI_API_KEY`, `AI_MODEL`, `SESSION_SECRET`, `TEAM_ADMIN_CODE`, `OFFICIAL_BANK_CONTACT_URL`, `OFFICIAL_DOMAINS`.
2. **Strict Input Validation**: Zod schemas on every API payload, query param, and route param; HTTP `400` on invalid input.
3. **Rate Limiting**: Enforce `src/lib/rate-limit.ts` on all `/api/ai/*`, `/api/reports`, `/api/team/*`, and `/api/demo/*` routes (`429` + `Retry-After`).
4. **Prompt-Injection Hardening**: Wrap untrusted text in `<untrusted_user_input>` delimiters; instruct Gemini to treat it strictly as data; validate structured JSON output via Zod.
5. **PII Redaction**: Mask card numbers, IBAN/RIB, phones, emails, and OTP-like codes before any AI call or DB persistence.
6. **Session Cookies**: Signed `httpOnly` cookies (`SESSION_SECRET`, min 32 chars). No third-party auth.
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

- **Skills used**: `ponytail` / `ponytail-review` (lean architecture & quality review), `verification-before-completion` (step gates), `systematic-debugging` (Next.js 16 & Playwright diagnostics), `test-driven-development` (heuristics/API/component tests), `brainstorming` / `writing-plans` (step planning).
- **MCP tools used**: `context7` (Next.js 16, next-intl, Tailwind/Motion docs), `playwright` (E2E, Scenario Director, visual, axe accessibility verification).
