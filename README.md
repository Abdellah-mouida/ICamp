# Keno — Innovation Camp (Team 15)

**Keno** — *"La pause qui vous protège."* · *"Un doute ? Vérifiez avant d'agir."*

Built for **Innovation Camp (iCamp)**, sponsored by **INJAZ Maroc** and **Fondation Attijariwafa bank** by **Team 15**.  
Keno is a human-in-the-loop AI anti-scam assistant inside the virtual demo bank **Banque Démo**, designed to create a **moment of reflection at the critical instant** before someone acts under pressure.

> **Challenge**: *"Comment utiliser l'IA pour aider un client à reconnaître une tentative d'arnaque bancaire et à adopter le bon réflexe avant d'agir ?"*
>
> All accounts, balances, transactions, phone scripts, SMS, and URLs are **100% fictional demo data** (`Démo, données fictives`). Never present Banque Démo as the real Attijariwafa bank, and never enter real banking credentials.

---

## Three Key Moments & Reflex Framework

Every screen reinforces **Recevoir → Analyser → Conseiller** (*pause then choose*) and **STOP → VÉRIFIER → SIGNALER**:

1. **Keno Call** (`/keno-call`): Detects suspicious calls from fake advisors asking for OTP codes, safe-account transfers, or remote-access apps, triggering a calm full-screen alert *(Simulation — prototype of the mobile banking app)*.
2. **Keno Link & QR** (`/keno-link`): Static-only lexical/structural analyzer + camera/image QR decoder with a traffic light (`Vert` / `Orange` / `Rouge`). **Never fetches or opens submitted URLs.**
3. **Keno Pause** (`/keno-pause`, `/transfer`): Adaptive reflective pause before confirming a sensitive transfer under pressure (new beneficiary, unusual amount/hour, active call, new device, pressure/secrecy/OTP signals). Keno never blocks silently — the human chooses after pausing.

> *"L'IA apporte une aide à la vigilance ; elle ne garantit pas qu'un message est sûr."*  
> *"La banque ne vous demandera jamais votre code confidentiel."*

---

## Architecture Diagram

```mermaid
flowchart LR
    U["Client (FR / EN / AR RTL)"] -->|"Call / Link / QR / Pause / Ask"| API["Next.js 16 App Router API"]
    API -->|"1. Zod + Rate Limit"| G0["Golden Fixture Check (Offline Jury / Demo)"]
    G0 -->|"Custom Input"| R["redactPII (Card, IBAN/RIB, Phone, Email, OTP)"]
    R -->|"2. Deterministic Heuristics"| H["heuristics.ts / link-heuristics.ts / call-heuristics.ts"]
    H -->|"3. Untrusted Delimiter + Failover"| KP["key-pool.ts (Round-robin Gemini keys)"]
    KP -->|"4. @google/genai (JSON / SSE)"| G["Google Gemini API (gemini-3.5-flash)"]
    G -->|"5. Zod Validation"| M["mergeResults (AI never downgrades heuristic RED)"]
    H -.->|"Timeout / 429 / SAFETY / Invalid JSON"| M
    M -->|"6. Persist Redacted Log"| DB["Neon Postgres via Prisma 7"]
    M -->|"7. Pause / Traffic Light + STOP-VÉRIFIER-SIGNALER"| U
```

---

## Tech Stack

- **Framework**: Next.js 16 (`src/proxy.ts`, Turbopack, async `params`/`cookies`/`headers`, `updateTag`), React 19, TypeScript (`strict: true`), Node 22
- **UI & Motion**: Tailwind CSS v4 (dark-first navy `#070B1A`, Keno blue `#4715E9`/`#2563EB`, Keno pause dot `#FFD21F`), `shadcn/ui`, `lucide-react`, Framer Motion, GSAP + ScrollTrigger (lazy-loaded), Lenis, Recharts
- **Media & QR**: `sharp` (trimmed logos & favicon/OG generation), `qrcode` (client sample QR generation), `jsqr` + `BarcodeDetector` (QR decoding)
- **Database**: Neon Postgres via Prisma 7 (`@prisma/adapter-pg`) — sole backend service
- **Sessions**: Signed `httpOnly` HMAC-SHA256 cookies (`SESSION_SECRET`)
- **AI Layer**: Google Gemini via `@google/genai` (`AI_MODEL=gemini-3.5-flash`), key rotation (`key-pool.ts`), PII redaction, golden fixtures, and heuristic fallback
- **i18n**: `next-intl` — French (default), English, Arabic (full RTL with `Cairo`)
- **Testing**: Vitest + Testing Library, Playwright + `@axe-core/playwright`, Lighthouse

---

## Folder Structure

```text
/
├── fixtures/                   # Re-export of typed fixtures (40 links, 10 QR, 15 SMS, 12 calls)
├── prisma/
│   ├── schema.prisma           # PauseCheck, LinkCheck, CallCheck, IdentityCheck, User, Account, Transfer, TeamMember...
│   ├── migrations/             # Includes 20261205103000_keno_pause_check
│   └── seed.ts                 # 3 demo personas (Senior/Student/Entrepreneur) + checks
├── public/logos/               # keno.png, attijariwafa-fondation.png, injaz-maroc.png (+ @2x)
├── scripts/
│   ├── check-routes.mjs        # Route audit across FR/EN/AR, 301 redirects & API endpoints
│   ├── run-lighthouse.mjs      # Mobile + 4x CPU / Slow 4G Lighthouse audit
│   └── safe-migrate.mjs        # Runs prisma migrate deploy safely on Vercel builds
├── src/
│   ├── proxy.ts                # Next.js 16 proxy: next-intl locale routing & optimistic session redirects
│   ├── app/
│   │   ├── [locale]/
│   │   │   ├── page.tsx        # Keno dark-first flagship landing + live SMS analyzer + Team 15
│   │   │   ├── projet/         # Full project story, 3 personas, BMC, architecture & jury Q&A
│   │   │   ├── demo/           # Zero-login demo hub + /demo/jury guided 8-step presentation
│   │   │   ├── (bank)/         # login, bank (+ Scenario Director), keno-call, keno-link, keno-pause, transfer, ask, academy, reports
│   │   │   └── team/manage/    # Passcode-gated Team 15 CRUD + DnD ordering
│   │   └── api/
│   │       ├── ai/             # analyze, link, call, pause, guard (alias), coach (SSE)
│   │       ├── academy/answer/ # Quiz persistence + Security Score update
│   │       ├── demo/guest/     # Zero-login guest session & demo reset
│   │       ├── health/         # DB reachability + AI key-pool counts (no secrets)
│   │       ├── identity/check/ # Optional simulated Face ID + Digital Fingerprint check
│   │       ├── reports/        # ScamReport CRUD
│   │       ├── team/           # TeamMember CRUD + reorder
│   │       ├── transfers/      # Atomic balance update + PauseCheck
│   │       └── user/profile/   # Persona profile & Senior textScale updates
│   ├── components/             # ui, shared, landing, projet, demo, bank, shield, team, motion
│   ├── fixtures/               # Typed link, QR, SMS, and call script datasets
│   ├── lib/
│   │   ├── ai/                 # client, key-pool, redact, heuristics, link-heuristics, call-heuristics, golden, prompts, schemas, merge
│   │   ├── academy/            # 12 curated anti-scam scenarios (FR/EN/AR)
│   │   ├── bank.ts             # Demo personas, guest fallback, dashboard & reports queries
│   │   ├── device-fingerprint.ts # SubtleCrypto SHA-256 coarse device hashing
│   │   ├── prisma.ts           # Prisma 7 singleton with @prisma/adapter-pg
│   │   ├── rate-limit.ts       # Sliding-window rate limiter
│   │   ├── session.ts          # Signed httpOnly cookie session management
│   │   └── team.ts             # React cache()-deduped TeamMember loader with 2s timeout fallback
│   └── messages/               # fr.json, en.json, ar.json (parity-checked keys)
└── tests/e2e/                  # Playwright + axe accessibility specs
```

---

## Environment Variables

Copy `.env.example` to `.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@ep-xxxx-pooler.region.aws.neon.tech/neondb?sslmode=require"
DIRECT_URL="postgresql://USER:PASSWORD@ep-xxxx.region.aws.neon.tech/neondb?sslmode=require"
GEMINI_API_KEY="your-gemini-key"
GEMINI_API_KEYS=""
AI_MODEL="gemini-3.5-flash"
SESSION_SECRET="replace-with-a-random-string-at-least-32-chars"
TEAM_ADMIN_CODE="your-team-admin-passcode"
OFFICIAL_BANK_CONTACT_URL="https://banque-demo.example/fr/contact-officiel"
OFFICIAL_DOMAINS="banque-demo.example,keno-demo.example"
```

---

## Database Setup (Neon Postgres + Prisma 7)

```bash
pnpm install
npx prisma generate
pnpm run db:deploy
pnpm run db:seed
```

> `TeamMember` is intentionally **not** seeded. Manage Team 15 members via `/fr/team/manage`.

---

## Scripts

- `pnpm run dev` — start Next.js 16 Turbopack dev server
- `pnpm run build` — production build (`scripts/safe-migrate.mjs` + `next build`)
- `pnpm run typecheck` — `next typegen && tsc --noEmit`
- `pnpm run lint` — ESLint CLI + `jsx-a11y` accessibility rules
- `pnpm test` — Vitest unit, fixture accuracy, and security tests
- `pnpm run test:e2e` — Playwright + `@axe-core/playwright` E2E tests
- `BASE_URL=http://127.0.0.1:3000 node scripts/check-routes.mjs` — audit every route across FR/EN/AR & 301 redirects
