# Keno — Vercel Deployment Checklist

Production deployment guide for **Keno** (Next.js 16 App Router + React 19 + Neon Postgres + Prisma 7 + Google Gemini via `@google/genai`).

> **Architecture note:** Neon Postgres (via Prisma) is the only database/backend service. Sessions use signed `httpOnly` cookies (`SESSION_SECRET`). All money, accounts, SMS, URLs, and customers are fictional demo data (`Démo, données fictives`).

---

## 1. Create & Configure Neon Postgres (Production)

1. Sign in to [Neon Console](https://console.neon.tech) and create a project (e.g., `keno-prod`).
2. Select **Frankfurt (`eu-central-1`)** to co-locate with Vercel's `fra1` region (`vercel.json`) for minimal latency from Morocco & Europe.
3. Copy **both** connection strings from **Connection Details**:
   - **Pooled connection string** (`-pooler` host, `sslmode=verify-full` or `sslmode=require`) → `DATABASE_URL`
   - **Direct (unpooled) connection string** (no `-pooler` host) → `DIRECT_URL`
4. Run production migrations and seed the 3 fictional personas (Senior / Student / Entrepreneur) + sample checks from your local machine:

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
| `OFFICIAL_BANK_CONTACT_URL` | Yes | `https://banque-demo.example/fr/contact-officiel` |
| `OFFICIAL_DOMAINS` | Yes | `banque-demo.example,keno-demo.example` |
| `NEXT_PUBLIC_SITE_URL` | Optional | Canonical HTTPS origin for `robots.txt` & `sitemap.xml` |

---

## 4. Deploy & Verify on Vercel

1. **Connect Repo**: Import the GitHub repository in Vercel.
   - **Framework Preset**: Next.js
   - **Node.js Version**: `22.x` (`package.json` `engines.node` is `22.x`)
   - **Install Command**: `pnpm install` (triggers `postinstall` → `prisma generate`)
   - **Build Command**: `pnpm run build` (runs `scripts/safe-migrate.mjs` → `prisma migrate deploy` when `VERCEL=1`, then `next build`)
2. **Region & Timeouts (`vercel.json` + Route Exports)**:
   - Serverless functions run in `fra1` (Frankfurt).
   - AI routes (`/api/ai/*`) export `maxDuration = 30` (supports streaming Keno chat & Gemini Vision).
   - Academy answer route (`/api/academy/answer`) exports `maxDuration = 15`.
3. **Post-Deploy Smoke Check**:
   - Hit `GET https://<your-domain>/api/health` and confirm:
     - `ok: true`
     - `db.reachable: true`
     - `ai.configuredKeys >= 1`
     - `config.sessionSecretConfigured: true`
   - Run the full route audit against your deployed URL (covers `/fr`, `/en`, `/ar`, `/projet`, `/demo`, `/demo/jury`, `/bank`, `/keno-call`, `/keno-link`, `/keno-pause`, `/transfer`, `/ask`, `/academy`, `/reports`, `/team/manage`, and 301 redirects from legacy routes):

```bash
BASE_URL="https://<your-domain>" node scripts/check-routes.mjs
```

---

## 5. Error Monitoring & Observability

- **Vercel Logs**: Inspect **Deployments → Logs / Runtime Logs** for API errors (`[api/ai/*]`, `[safe-migrate]`, `[team]`). API keys and PII are automatically redacted before logging.
- **Health Monitoring**: Poll `/api/health` every 1–5 minutes (alerts on HTTP `503` when DB becomes unreachable or `ok: false`).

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
