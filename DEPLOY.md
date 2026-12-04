# Wafa Shield — Vercel Deployment Checklist

Production deployment guide for **Wafa Shield** (Next.js 15 App Router + Neon Postgres + Prisma 7 + Google Gemini via `@google/genai`).

> **Architecture note:** Neon Postgres (via Prisma) is the only database/backend service. Sessions use signed `httpOnly` cookies (`SESSION_SECRET`). All money, accounts, and customers are fictional demo data.

---

## 1. Create & Configure Neon Postgres (Production)

1. Sign in to [Neon Console](https://console.neon.tech) and create a project (e.g., `wafa-shield-prod`).
2. Select **Frankfurt (`eu-central-1`)** to co-locate with Vercel's `fra1` region (`vercel.json`) for minimal latency from Morocco & Europe.
3. Copy **both** connection strings from **Connection Details**:
   - **Pooled connection string** (`-pooler` host, `sslmode=verify-full` or `sslmode=require`) → `DATABASE_URL`
   - **Direct (unpooled) connection string** (no `-pooler` host) → `DIRECT_URL`
4. Run production migrations and seed the 3 fictional personas + 66 transactions + 10 beneficiaries from your local machine (pointing `.env` or inline env vars at the production URLs):

```bash
DIRECT_URL="postgresql://..." DATABASE_URL="postgresql://..." pnpm db:deploy
DIRECT_URL="postgresql://..." DATABASE_URL="postgresql://..." pnpm db:seed
```

> Do **not** seed Team 15 members via `db:seed`; manage them securely through `/fr/team/manage` using `TEAM_ADMIN_CODE`.

---

## 2. Prepare Secrets & Gemini Keys

Generate strong secrets locally:

```bash
# 32+ character HMAC session signing key
openssl rand -base64 32

# Team admin passcode (choose a strong code for Team 15)
openssl rand -hex 8
```

Prepare Google Gemini API keys from [Google AI Studio](https://aistudio.google.com/):
- Single key: set `GEMINI_API_KEY`
- Recommended for iCamp demo day (round-robin + automatic 429/5xx failover): set `GEMINI_API_KEYS` as a comma-separated list of 2–10 keys (`key1,key2,key3`).
- Set `AI_MODEL=gemini-3.5-flash`.

---

## 3. Configure Vercel Environment Variables

In **Vercel Project → Settings → Environment Variables**, add the following for **Production** (and **Preview** if using preview branches):

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Neon pooled Postgres URL |
| `DIRECT_URL` | Yes | Neon direct Postgres URL (used by `prisma migrate deploy`) |
| `GEMINI_API_KEYS` | Yes* | Comma-separated Gemini API keys (`key1,key2,...`) |
| `GEMINI_API_KEY` | Fallback | Used only if `GEMINI_API_KEYS` is omitted |
| `AI_MODEL` | Yes | `gemini-3.5-flash` |
| `SESSION_SECRET` | Yes | Random string, **minimum 32 characters** |
| `TEAM_ADMIN_CODE` | Yes | Passcode for `/[locale]/team/manage` |
| `OFFICIAL_BANK_CONTACT_URL` | Yes | `https://www.attijariwafabank.com/fr/contact` |

---

## 4. Deploy & Verify on Vercel

1. **Connect Repo**: Import the GitHub repository in Vercel.
   - **Framework Preset**: Next.js
   - **Node.js Version**: `20.x` or `22.x` (`package.json` `engines.node` is `>=20.9.0 <23.0.0`)
   - **Install Command**: `pnpm install` (triggers `postinstall` → `prisma generate`)
   - **Build Command**: `pnpm run build` (runs `scripts/safe-migrate.mjs` → `prisma migrate deploy` when `VERCEL=1`, then `next build --turbopack`)
2. **Region & Timeouts (`vercel.json`)**:
   - Serverless functions run in `fra1` (Frankfurt).
   - AI routes (`/api/ai/**`) have `maxDuration: 30` (supports streaming Coach & Gemini Vision).
   - Academy answer route (`/api/academy/**`) has `maxDuration: 15`.
3. **Post-Deploy Smoke Check**:
   - Hit `GET https://<your-domain>/api/health` and confirm:
     - `ok: true`
     - `db.reachable: true`
     - `ai.configuredKeys >= 1`
     - `config.sessionSecretConfigured: true`
   - Visit `/fr`, `/en`, `/ar` (check RTL layout & dark/light toggle).
   - Run a live analysis on `/fr`, log in on `/fr/login`, trigger a Red transfer on `/fr/transfer`, test `/fr/shield`, `/fr/coach`, `/fr/academy`, `/fr/reports`, and add Team 15 members on `/fr/team/manage`.
4. **Custom Domain (Optional)**:
   - Add your domain in **Vercel → Settings → Domains**, configure the `A` / `CNAME` DNS records, and verify automatic TLS provisioning.

---

## 5. Error Monitoring & Observability

- **Vercel Logs**: Inspect **Deployments → Logs / Runtime Logs** for API errors (`[api/ai/*]`, `[safe-migrate]`, `[team]`). API keys and PII are automatically redacted before logging.
- **Health Monitoring**: Poll `/api/health` every 1–5 minutes with Vercel Monitoring / UptimeRobot / Checkly (alerts on HTTP `503` when DB becomes unreachable or `ok: false`).
- **Optional Sentry Integration**:
  1. Run `npx @sentry/wizard@latest -i nextjs` and add `SENTRY_DSN` in Vercel env vars.
  2. Update `connect-src` in `next.config.ts` CSP to permit your Sentry ingest domain (e.g., `https://*.ingest.sentry.io`).
  3. Ensure `beforeSend` strips `request.data` / headers so user messages or cookies are never sent to Sentry.

---

## 6. Rollback Plan

1. **Application Rollback (Instant, < 30s)**:
   - Open **Vercel → Deployments**, select the last known-good deployment, and click **Promote to Production** (or `vercel rollback`).
2. **Database Migration Rollback**:
   - Prefer additive/backward-compatible Prisma migrations so an older app deployment still works against the newer schema.
   - If a migration breaks production, restore a **Neon point-in-time branch/snapshot** or apply a corrective forward migration via `pnpm db:deploy`.
3. **Secret / API Key Incident**:
   - Rotate compromised Gemini keys in Google AI Studio and update `GEMINI_API_KEYS` in Vercel → Redeploy.
   - Rotate `SESSION_SECRET` to immediately invalidate all active demo/admin cookies, or change `TEAM_ADMIN_CODE` to lock out admin edits.
