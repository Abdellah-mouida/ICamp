# Wafa Shield — iCamp Challenge (Team 15)

**Wafa Shield** is a virtual (100% fictional) banking web application with an embedded AI **Scam Shield**, built for the **iCamp** challenge sponsored by **INZAJ** and **Fondation Attijariwafa bank**.

> **Challenge**: *"IA et cybersécurité : aider les clients à déjouer les arnaques bancaires."*
>
> All accounts, balances, transactions, and customer profiles are **100% fictional demo data**. Never enter real banking credentials.

---

## Core Framework: STOP → VERIFY → REPORT

Wafa Shield helps banking customers in three stages:
1. **Spot** suspicious patterns in SMS, WhatsApp, emails, phone calls, URLs, or transfers.
2. **Understand** the manipulation tactic and risk score in calm, plain, non-blaming language.
3. **Adopt** the right reflex before acting: **STOP → VERIFY → REPORT** (*Arrêter → Vérifier → Signaler* / *توقف ← تحقق ← أبلغ*).

---

## Screenshots (Placeholders)

| Surface | Description | Screenshot |
| --- | --- | --- |
| Landing & Live Demo | Hero, animated STOP-VERIFY-REPORT flow, live Scam Analyzer | `docs/screenshots/landing-placeholder.png` |
| Virtual Bank Dashboard | Balances, 3D virtual card, spending chart, Security Score ring | `docs/screenshots/dashboard-placeholder.png` |
| Transaction Guard (Red) | 60s cooling-off timer + STOP-VERIFY-REPORT panel before transfer | `docs/screenshots/guard-red-placeholder.png` |
| Scam Analyzer & Coach | Highlighted red-flag phrases, Gemini vision, streaming AI Coach | `docs/screenshots/shield-coach-placeholder.png` |
| Academy & Reports | 12 Moroccan-inspired scenarios, XP/badges, printable reports | `docs/screenshots/academy-reports-placeholder.png` |

---

## Architecture Diagram

```mermaid
flowchart LR
    U["Customer (Browser: FR / EN / AR RTL)"] -->|"Input / Transfer / Chat"| API["Next.js 15 App Router API"]
    API -->|"1. Zod + Rate Limit"| R["redactPII (Card, IBAN/RIB, Phone, Email, OTP)"]
    R -->|"2. Deterministic Pre-Score"| H["heuristics.ts (FR/EN/AR/Darija signals)"]
    H -->|"3. Untrusted Delimiter + Failover"| KP["key-pool.ts (Round-robin Gemini keys)"]
    KP -->|"4. @google/genai (JSON / Vision / SSE)"| G["Google Gemini API"]
    G -->|"5. Zod Validation"| M["mergeResults (Enforces Risk Floor)"]
    H -.->|"Timeout / 429 / SAFETY / Invalid JSON"| M
    M -->|"6. Persist Redacted Log"| DB["Neon Postgres via Prisma 7"]
    M -->|"7. Verdict + STOP-VERIFY-REPORT"| U
```

---

## Tech Stack

- **Framework**: Next.js 15 (App Router, Turbopack), React 19, TypeScript (`strict: true`)
- **UI & Motion**: Tailwind CSS v4, `shadcn/ui`, `lucide-react`, Framer Motion, GSAP + ScrollTrigger, Lenis, Recharts
- **Database**: Neon Postgres via Prisma 7 (`@prisma/adapter-pg`) — sole backend service
- **Sessions**: Signed `httpOnly` HMAC-SHA256 cookies (`SESSION_SECRET`)
- **AI Layer**: Google Gemini via `@google/genai` (`AI_MODEL=gemini-3.5-flash`), key rotation (`key-pool.ts`), PII redaction, and deterministic heuristic fallback
- **i18n**: `next-intl` — French (default), English, Arabic (full RTL with `Cairo`)
- **Testing**: Vitest + Testing Library, Playwright + `@axe-core/playwright`

---

## Folder Structure

```text
/
├── prisma/
│   ├── schema.prisma           # 9 models, 5 enums, FK & createdAt indexes
│   └── seed.ts                 # 3 demo personas (22 tx each), no seeded team members
├── public/logos/               # attijariwafa-fondation.svg, inzaj.svg, icamp.svg
├── src/
│   ├── app/
│   │   ├── [locale]/
│   │   │   ├── page.tsx        # Public landing + live analyzer + Team 15
│   │   │   ├── (bank)/         # login, dashboard, transfer, shield, coach, academy, reports
│   │   │   └── team/manage/    # Passcode-gated Team 15 CRUD + DnD ordering
│   │   └── api/
│   │       ├── ai/             # analyze (JSON + vision), guard, coach (SSE)
│   │       ├── academy/answer/ # Quiz persistence + Security Score update
│   │       ├── health/         # DB + AI key-pool status (no secrets)
│   │       ├── reports/        # ScamReport CRUD
│   │       ├── team/           # TeamMember CRUD + reorder
│   │       └── transfers/      # Atomic balance update + GuardCheck
│   ├── components/             # ui, landing, bank, shield, team, motion, providers
│   ├── lib/
│   │   ├── ai/                 # client, key-pool, redact, heuristics, prompts, schemas, merge
│   │   ├── academy/            # 12 curated Moroccan-inspired scenarios (FR/EN/AR)
│   │   ├── bank.ts             # Demo personas, dashboard, academy, reports queries
│   │   ├── prisma.ts           # Prisma 7 singleton with @prisma/adapter-pg
│   │   ├── rate-limit.ts       # Sliding-window rate limiter
│   │   ├── session.ts          # Signed httpOnly cookie session management
│   │   └── team.ts             # Cached TeamMember loader with graceful fallback
│   └── messages/               # fr.json, en.json, ar.json (530+ parity-checked keys)
└── tests/e2e/                  # Playwright + axe accessibility specs
```

---

## Environment Variables

Copy `.env.example` to `.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@ep-xxxx-pooler.region.aws.neon.tech/neondb?sslmode=require"
DIRECT_URL="postgresql://USER:PASSWORD@ep-xxxx.region.aws.neon.tech/neondb?sslmode=require"
GEMINI_API_KEY="your-gemini-key"
# Optional comma-separated list (1-10 keys) for round-robin failover:
GEMINI_API_KEYS=""
AI_MODEL="gemini-3.5-flash"
SESSION_SECRET="replace-with-a-random-string-at-least-32-chars"
TEAM_ADMIN_CODE="your-team-admin-passcode"
OFFICIAL_BANK_CONTACT_URL="https://www.attijariwafabank.com/fr/contact"
```

---

## Database Setup (Neon Postgres + Prisma 7)

1. Create a project in [Neon](https://neon.tech) and copy both the **pooled** (`-pooler`) URL into `DATABASE_URL` and the **direct** URL into `DIRECT_URL`.
2. Generate Prisma Client, run migrations, and seed the 3 demo personas:

```bash
pnpm install
npx prisma generate
pnpm run db:migrate -- --name init
pnpm run db:seed
```

Useful DB commands:
- `pnpm run db:studio` — open Prisma Studio
- `pnpm run db:reset` — reset, re-migrate, and re-seed

> Note: `TeamMember` is intentionally **not** seeded. Manage real Team 15 members via `/fr/team/manage`.

---

## Scripts

- `pnpm run dev` — start Next.js development server
- `pnpm run build` — production build (`next build --turbopack`)
- `pnpm run typecheck` — TypeScript strict check (`tsc --noEmit`)
- `pnpm run lint` — ESLint + `jsx-a11y` accessibility rules
- `pnpm test` — Vitest unit & security tests
- `pnpm run test:e2e` — Playwright + `@axe-core/playwright` E2E tests
- `pnpm run format` — Prettier formatting check
