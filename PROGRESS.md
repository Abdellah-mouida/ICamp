# Keno — Master Refactor Progress

Checklist for refactoring to **Keno** (*"La pause qui vous protège."*) on Next.js 16 + React 19 — iCamp Team 15.

- [x] **Step A**: Upgrade to Next.js 16.5.0 + React 19.3.1 + ESLint flat config (`proxy.ts`, async params/cookies/headers, `updateTag`/`revalidateTag`, top-level `turbopack`, `next typegen`, `vercel.json`/`CLAUDE.md`/`DEPLOY.md`), verify `typecheck`, `lint`, `vitest`, `build`, and `scripts/check-routes.mjs` (47/47 routes)
- [x] **Step B**: Skills inventory; rewrite `CLAUDE.md` and `DESIGN.md` for Keno (navy/blue/yellow, blur guardrails, Keno Call / Keno Link & QR / Keno Pause)
- [x] **Step C**: Process `/public/logos/keno.png` with `sharp` (trim, sample blue & yellow tokens), build animated `KenoMark`, generate favicon, apple-touch-icon, 1200x630 OG image, verify `<SponsorLogos />` & iCamp wordmark
- [x] **Step D**: Keno Design System (`globals.css`, aurora/radial/blur guardrails) & shared components (`GlassCard`, `SpotlightCard`, `PauseCard`, `PhoneFrame`, `TrafficLight`, `RiskBadge`, `ReflexPanel`, `ClueChip`, `StepTimeline`, `BeforeAfterSplit`, `PersonaCard`, `CanvasGrid`, `Marquee`, `Reveal`, `Tilt`, `CountUp`, `GradientText`, `AuroraBackground`)
- [x] **Step E**: Prisma schema migration (`PauseCheck` replacing `GuardCheck` with trigger signals, `pauseSeconds`, `userDecision`, `decisionAfterMs`; `LinkCheck`, `CallCheck`, `IdentityCheck`, `User.profile`/`textScale`, `Channel` enum `CALL`/`LINK`/`QR`, `RiskLevel` `SAFE`/`SUSPICIOUS`/`DANGEROUS`), fixtures & seed update
- [x] **Step F**: Heuristics, Zod schemas, Keno prompts (*"pause then choose"*), API routes (`/api/ai/link`, `/api/ai/call`, `/api/ai/pause`, `/api/ai/coach`, `/api/ai/analyze`), and golden fixture results
- [x] **Step G**: Home `/` (flagship dark-first landing) and `/projet` (personas, situations, Avant/Après, limits, 9-block BMC, architecture, jury Q&A)
- [x] **Step H**: Bank & module pages (`/login`, `/bank` dashboard + Scenario Director, `/keno-call`, `/keno-link`, `/keno-pause`, `/transfer`, `/ask`, `/academy`, `/reports`, 301 redirects)
- [x] **Step I**: `/demo` hub and `/demo/jury` (keyboard shortcuts, 3-minute timer, speaker notes, offline golden fixtures)
- [x] **Step J**: Complete & proofread FR, EN, AR translations (retire all old names, RTL pass, locale formatting)
- [x] **Step K**: Polish (axe & `jsx-a11y`, blur/backdrop mobile budget, security headers/CSP, `OfflineNotice`, `error.tsx`/`404`/`500`, `README.md`, `DEMO_SCRIPT.md`)
- [x] **Phase 9**: Deployment setup (`postinstall`, `prisma migrate deploy`, Node 22, `DEPLOY.md`, `vercel.json`, `/api/health`, local `scripts/check-routes.mjs` — re-run `BASE_URL=https://<vercel-url> node scripts/check-routes.mjs` after pushing to Vercel)
- [ ] **Phase 10**: Complete testing suite (Vitest ≥80%, fixture accuracy, API/Next 16 tests, component tests, Playwright E2E + Scenario Director + 20x jury run, visual regression, axe, Lighthouse mobile + Slow 4G + 4x CPU, security audit, CI, `TEST_REPORT.md`)
