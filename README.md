# Wafa Shield — iCamp Challenge (Team 15)

**Wafa Shield** is a virtual (100% fictional) banking web application with an embedded AI **Scam Shield**, built for the **iCamp** challenge sponsored by **INZAJ** and **Fondation Attijariwafa bank**.

All accounts, balances, transactions, and customer profiles are fictional demo data. Wafa Shield helps users **Spot** suspicious situations, **Understand** the risk, and **Adopt** the **STOP → VERIFY → REPORT** reflex before acting.

---

## Database setup

Wafa Shield uses **Prisma 7** (`@prisma/adapter-pg`) on **Neon Postgres** as its only backend service.

### 1. Create a Neon Postgres project

1. Create a free project in [Neon](https://neon.tech).
2. Copy **two** connection strings from the Neon dashboard:
   - **Pooled connection string** (host contains `-pooler`): used at runtime by the Next.js server via `DATABASE_URL`.
   - **Direct connection string** (non-pooled): used by Prisma CLI (`migrate`, `studio`, `reset`) via `DIRECT_URL` in `prisma.config.ts`.
3. Copy `.env.example` to `.env` and fill in your environment variables:

```env
DATABASE_URL="postgresql://USER:PASSWORD@ep-xxxx-pooler.region.aws.neon.tech/neondb?sslmode=require"
DIRECT_URL="postgresql://USER:PASSWORD@ep-xxxx.region.aws.neon.tech/neondb?sslmode=require"
GEMINI_API_KEY="..."
# Optional comma-separated keys if rotating:
# GEMINI_API_KEYS="key1,key2"
AI_MODEL="gemini-3.5-flash"
SESSION_SECRET="replace-with-a-random-string-at-least-32-chars"
TEAM_ADMIN_CODE="..."
OFFICIAL_BANK_CONTACT_URL="https://www.attijariwafabank.com/fr/contact"
```

### 2. Run migrations and seed demo data

```bash
# 1. Generate Prisma Client (also runs automatically on pnpm install)
npx prisma generate

# 2. Apply initial database migration
pnpm run db:migrate -- --name init

# 3. Seed the 3 fictional demo personas (student, retiree, smb) + 22 transactions each
pnpm run db:seed
```

Useful database commands:

- `pnpm run db:studio` — open Prisma Studio to inspect tables
- `pnpm run db:reset` — reset database, re-apply migrations, and re-run the seed

> Note: `TeamMember` is intentionally **not** seeded. Add real Team 15 members via `/team/manage` once the admin routes are connected.
