# Vigilance IA — Innovation Camp (Team 15)

**Vigilance IA** — *"Un doute ? Vérifiez avant d'agir."*

Built for **Innovation Camp (iCamp)**, sponsored by **INJAZ Maroc** and **Fondation Attijariwafa bank**.  
Vigilance IA is an AI-powered banking cybersecurity assistant integrated into a fictional mobile demo bank (**Banque Démo**).

> **Challenge**: *"Comment utiliser l'IA pour aider un client à reconnaître une tentative d'arnaque bancaire et à adopter le bon réflexe avant d'agir ?"*
>
> All accounts, balances, transactions, phone scripts, SMS, and URLs are **100% fictional demo data** (`Démo – données fictives`). Never present Banque Démo as the real Attijariwafa bank, and never enter real banking credentials.

---

## Core Modules & Reflex Framework

Every screen reinforces **Recevoir → Analyser → Conseiller** and **STOP → VÉRIFIER → SIGNALER**:

1. **Gardien de l'appel** (`/call-guardian`): Detects suspicious calls from fake bank advisors asking for OTP codes, safe-account transfers, or remote-access apps, showing real-time line-by-line alerts *(Simulation)*.
2. **AI Coach Bancaire** (`/coach`): Adapts tone, font scale (+20% for Senior), and alerts to the client profile (Senior, Student, Entrepreneur), flags suspicious behaviors, and demonstrates **Face ID + Digital Fingerprint** step-up verification *(Simulation)*.
3. **Mou3ayin Lien & QR** (`/link-checker`): Static-only lexical/structural analyzer + camera/image QR decoder with a clear traffic light (`Vert` / `Orange` / `Rouge`). **Never fetches or opens submitted URLs.**

> *"L'IA apporte une aide à la vigilance ; elle ne garantit pas qu'un message est sûr."*  
> *"La banque ne vous demandera jamais votre code confidentiel."*

---

## Screenshots (Placeholders)

| Surface | Description | Screenshot |
| --- | --- | --- |
| Landing & Live Demo | Hero PhoneFrame, 3 modules, animated SMS clues + traffic light | `docs/screenshots/landing-placeholder.png` |
| `/projet` Story & Canvas | Personas, Avant/Après split, 9-block Business Model Canvas, FAQ | `docs/screenshots/projet-placeholder.png` |
| Mou3ayin Lien & QR | Static URL segment highlighting, QR decoder, TrafficLight & clues | `docs/screenshots/link-checker-placeholder.png` |
| Gardien de l'appel | Incoming call PhoneFrame, live risk meter, OTP block overlay | `docs/screenshots/call-guardian-placeholder.png` |
| AI Coach & Step-up | Persona switcher, behavior toggles, Face ID + Digital Fingerprint | `docs/screenshots/coach-stepup-placeholder.png` |
| Jury Guided Mode | Full-screen 8-step presentation with timer, speaker notes & fixtures | `docs/screenshots/demo-jury-placeholder.png` |

---

## Architecture Diagram

```mermaid
flowchart LR
    U["Client (FR / EN / AR RTL)"] -->|"Link / QR / Call / Chat / Transfer"| API["Next.js 15 App Router API"]
    API -->|"1. Zod + Rate Limit"| G0["Golden Fixture Check (Offline Jury / Demo)"]
    G0 -->|"Custom Input"| R["redactPII (Card, IBAN/RIB, Phone, Email, OTP)"]
    R -->|"2. Static / Chunk Heuristics"| H["link-heuristics.ts / call-heuristics.ts / heuristics.ts"]
    H -->|"3. Untrusted Delimiter + Failover"| KP["key-pool.ts (Round-robin Gemini keys)"]
    KP -->|"4. @google/genai (JSON / SSE)"| G["Google Gemini API"]
    G -->|"5. Zod Validation"| M["mergeResults (AI never downgrades heuristic RED)"]
    H -.->|"Timeout / 429 / SAFETY / Invalid JSON"| M
    M -->|"6. Persist Redacted Log"| DB["Neon Postgres via Prisma 7"]
    M -->|"7. Traffic Light + STOP-VÉRIFIER-SIGNALER"| U
```

---

## Tech Stack

- **Framework**: Next.js 15 (App Router), React 19, TypeScript (`strict: true`)
- **UI & Motion**: Tailwind CSS v4, `shadcn/ui`, `lucide-react`, Framer Motion, GSAP + ScrollTrigger, Lenis, Recharts
- **Media & QR**: `sharp` (trimmed sponsor logos), `qrcode` (client sample QR generation), `jsqr` + `BarcodeDetector` (QR scanning)
- **Database**: Neon Postgres via Prisma 7 (`@prisma/adapter-pg`) — sole backend service
- **Sessions**: Signed `httpOnly` HMAC-SHA256 cookies (`SESSION_SECRET`)
- **AI Layer**: Google Gemini via `@google/genai` (`AI_MODEL=gemini-3.5-flash`), key rotation (`key-pool.ts`), PII redaction, golden fixtures, and heuristic fallback
- **i18n**: `next-intl` — French (default), English, Arabic (full RTL with `Cairo`)
- **Testing**: Vitest + Testing Library, Playwright + `@axe-core/playwright`

---

## Folder Structure

```text
/
├── fixtures/                   # Re-export of typed fixtures (40 links, 10 QR, 15 SMS, 12 calls)
├── prisma/
│   ├── schema.prisma           # 12 models, 8 enums, FK & createdAt indexes
│   └── seed.ts                 # 3 demo personas (Senior/Student/Entrepreneur) + checks
├── public/logos/               # attijariwafa-fondation.png, injaz-maroc.png (+ @2x)
├── scripts/
│   ├── check-routes.mjs        # Route audit across FR/EN/AR + technical endpoints
│   └── safe-migrate.mjs        # Runs prisma migrate deploy safely on Vercel builds
├── src/
│   ├── app/
│   │   ├── [locale]/
│   │   │   ├── page.tsx        # Public landing + live SMS analyzer + Team 15
│   │   │   ├── projet/         # Full project story, BMC, architecture & jury Q&A
│   │   │   ├── demo/           # Zero-login demo hub + /demo/jury guided presentation
│   │   │   ├── (bank)/         # login, dashboard, call-guardian, link-checker, coach, transfer, academy, reports, shield (301)
│   │   │   └── team/manage/    # Passcode-gated Team 15 CRUD + DnD ordering
│   │   └── api/
│   │       ├── ai/             # analyze, link, call, guard, coach (SSE)
│   │       ├── academy/answer/ # Quiz persistence + Security Score update
│   │       ├── demo/guest/     # Zero-login guest session & demo reset
│   │       ├── health/         # DB reachability + AI key-pool counts (no secrets)
│   │       ├── identity/check/ # Step-up Face ID + Digital Fingerprint logging
│   │       ├── reports/        # ScamReport CRUD
│   │       ├── team/           # TeamMember CRUD + reorder
│   │       ├── transfers/      # Atomic balance update + GuardCheck
│   │       └── user/profile/   # Persona profile & Senior textScale updates
│   ├── components/             # ui, shared, landing, projet, demo, bank, shield, team, motion
│   ├── fixtures/               # Typed link, QR, SMS, and call script datasets
│   ├── lib/
│   │   ├── ai/                 # client, key-pool, redact, heuristics, link-heuristics, call-heuristics, golden, prompts, schemas, merge
│   │   ├── academy/            # 12 curated Moroccan-inspired scenarios (FR/EN/AR)
│   │   ├── bank.ts             # Demo personas, guest fallback, dashboard & reports queries
│   │   ├── device-fingerprint.ts # SubtleCrypto SHA-256 coarse device hashing
│   │   ├── prisma.ts           # Prisma 7 singleton with @prisma/adapter-pg
│   │   ├── rate-limit.ts       # Sliding-window rate limiter
│   │   ├── session.ts          # Signed httpOnly cookie session management
│   │   └── team.ts             # Cached TeamMember loader with 2s timeout fallback
│   └── messages/               # fr.json, en.json, ar.json (896 parity-checked keys)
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
OFFICIAL_BANK_CONTACT_URL="https://www.attijariwafabank.com/fr/contact"
OFFICIAL_DOMAINS="banque-demo.example,vigilance-ia.example"
```

---

## Database Setup (Neon Postgres + Prisma 7)

1. Create a project in [Neon](https://neon.tech) and copy both the **pooled** (`-pooler`) URL into `DATABASE_URL` and the **direct** URL into `DIRECT_URL`.
2. Generate Prisma Client, run migrations, and seed the 3 demo personas:

```bash
pnpm install
npx prisma generate
pnpm run db:deploy
pnpm run db:seed
```

Useful DB commands:
- `pnpm run db:migrate` — create/apply dev migration
- `pnpm run db:studio` — open Prisma Studio
- `pnpm run db:reset` — reset, re-migrate, and re-seed

> `TeamMember` is intentionally **not** seeded. Manage real Team 15 members via `/fr/team/manage`.

---

## Scripts

- `pnpm run dev` — start Next.js development server
- `pnpm run build` — production build (`scripts/safe-migrate.mjs` + `next build`)
- `pnpm run typecheck` — TypeScript strict check (`tsc --noEmit`)
- `pnpm run lint` — ESLint + `jsx-a11y` accessibility rules
- `pnpm test` — Vitest unit, fixture accuracy, and security tests
- `pnpm run test:e2e` — Playwright + `@axe-core/playwright` E2E tests
- `BASE_URL=http://127.0.0.1:3000 node scripts/check-routes.mjs` — audit every route across FR/EN/AR
- `pnpm run format` — Prettier formatting
