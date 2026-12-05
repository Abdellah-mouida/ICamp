# Vigilance IA — Master Pivot Progress

Checklist for the pivot to **Vigilance IA** ("Un doute ? Vérifiez avant d'agir.") — iCamp Team 15.

- [x] **Step A**: Diagnose Vercel route issue (`next build` vs `--turbopack`, `vercel.json` invalid `functions` glob, `(bank)` `force-dynamic`, `team.ts` 2s timeout guard, `robots.ts` & `sitemap.ts`, `scripts/check-routes.mjs`), create `PROGRESS.md`
- [x] **Step B**: Skills inventory; update `CLAUDE.md` and `DESIGN.md` for Vigilance IA concept, palette, typography, and rules
- [x] **Step C**: Process sponsor logos with `sharp` (`trim()`), save PNGs with real dimensions, remove root originals & placeholder SVGs, build `<SponsorLogos />` & iCamp typographic wordmark
- [x] **Step D**: Rebuild design system (`globals.css`, Tailwind tokens, Montserrat/Open Sans/Cairo) & shared components (`PhoneFrame`, `TrafficLight`, `RiskBadge`, `ClueChip`, `ReflexPanel`, `StepTimeline`, `BeforeAfterSplit`, `PersonaCard`, `CanvasGrid`, `Marquee`, `Reveal`, `Tilt`, `CountUp`, `PageTransition`)
- [x] **Step E**: Prisma schema migration (`LinkCheck`, `CallCheck`, `IdentityCheck`, `User.profile` & `textScale`, `Channel` enum `CALL`/`LINK`/`QR`, `RiskLevel` `SAFE`/`SUSPICIOUS`/`DANGEROUS`), `fixtures/` (40 links, 10 QR, 15 SMS, 12 call scripts), updated seed
- [x] **Step F**: Heuristics, Zod schemas, Gemini prompts, API routes for link/QR, call, and coach; golden fixture results
- [ ] **Step G**: Build Landing (`/`) and `/projet` (story, personas, situations, journey, before/after, limits, Business Model Canvas, architecture, jury Q&A)
- [ ] **Step H**: Build & restyle App pages (`/login`, `/dashboard`, `/call-guardian`, `/coach` with Face ID + Digital Fingerprint step-up, `/link-checker` with QR scan/upload, `/transfer`, `/academy`, `/reports`, 301 redirects)
- [ ] **Step I**: Build `/demo` hub and `/demo/jury` (keyboard shortcuts, speaker notes, 3-minute timer, offline golden fixtures)
- [ ] **Step J**: Complete & proofread FR, EN, and AR translations (RTL pass, number & date formatting)
- [ ] **Step K**: Quality polish (axe & `jsx-a11y`, Lighthouse performance, security headers & CSP, error boundaries/404/500, `README.md`, `DEMO_SCRIPT.md`)
- [ ] **Phase 9**: Deployment verification (`postinstall`, safe `prisma migrate deploy`, Node `engines`, `DEPLOY.md`, `/api/health`, live `scripts/check-routes.mjs`)
- [ ] **Phase 10**: Complete testing suite (Vitest ≥ 80% coverage, fixture accuracy, API failure mocks, component tests, Playwright E2E + 20x jury run + visual + axe, Lighthouse, security audit, GitHub Actions CI, `TEST_REPORT.md`)
