# Wafa Shield — iCamp Challenge (Team 15)

**Wafa Shield** is a virtual (100% fictional) banking web application with an embedded AI **Scam Shield**, built for the **iCamp** challenge sponsored by **INZAJ** and **Fondation Attijariwafa bank**.

All accounts, balances, transactions, and customer profiles are fictional demo data. Wafa Shield helps users **Spot** suspicious situations, **Understand** the risk, and **Adopt** the **STOP → VERIFY → REPORT** reflex before acting.

---

## Database setup

Wafa Shield uses **Prisma 7** (`@prisma/adapter-pg`) on **Neon Postgres** (or any PostgreSQL 15+ database, including Supabase Postgres).

### 1. Create a Neon Postgres project

1. Create a free project in [Neon](https://neon.tech).
2. Copy **two** connection strings from the Neon dashboard:
   - **Pooled connection string** (host contains `-pooler`): used at runtime by the Next.js server via `DATABASE_URL`.
   - **Direct connection string** (non-pooled): used by Prisma CLI (`migrate`, `studio`, `reset`) via `DIRECT_URL` in `prisma.config.ts`.
3. Copy `.env.example` to `.env` and fill in both variables:

```env
DATABASE_URL="postgresql://USER:PASSWORD@ep-xxxx-pooler.region.aws.neon.tech/neondb?sslmode=require"
DIRECT_URL="postgresql://USER:PASSWORD@ep-xxxx.region.aws.neon.tech/neondb?sslmode=require"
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

### Swapping Neon for Supabase Postgres

If you prefer **Supabase Postgres** over Neon:

1. In your Supabase project, go to **Project Settings → Database → Connection string**.
2. Set `DATABASE_URL` to the **Transaction pooler** URI (port `6543`, with `?pgbouncer=true`).
3. Set `DIRECT_URL` to the **Direct connection** (or Session pooler) URI (port `5432`).
4. Run `pnpm run db:migrate -- --name init` and `pnpm run db:seed` as usual.

---

## Supabase Storage (`team-photos` bucket)

Team 15 member portraits are stored in a **public-read** Supabase Storage bucket named `team-photos`. Client apps use `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (with optional server-only `SUPABASE_SECRET_KEY` / `SUPABASE_SERVICE_ROLE_KEY` for bypassing Storage RLS on uploads/deletions). Uploads are always validated server-side for MIME type (`image/jpeg`, `image/png`, `image/webp`) and file size (max `2 MB`).

Run the following SQL in the **Supabase SQL Editor** to create the bucket and enforce public read-only access:

```sql
-- 1. Create the public-read bucket (2 MB file limit, JPEG/PNG/WebP only)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'team-photos',
  'team-photos',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- 2. Allow anonymous/public read access to team portraits
create policy "Public read access for team-photos"
on storage.objects for select
to public
using (bucket_id = 'team-photos');

-- Note: Keep INSERT/UPDATE/DELETE restricted and add SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY)
-- to .env for server-only uploads. Only if you intentionally run without a secret key in .env,
-- add explicit bucket policies or use URL/avatar fallback in /team/manage.
```
