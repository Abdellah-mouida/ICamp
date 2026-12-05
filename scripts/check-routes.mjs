#!/usr/bin/env node

/**
 * Route manifest verification script for Vigilance IA.
 * Usage:
 *   BASE_URL=http://127.0.0.1:3000 node scripts/check-routes.mjs
 *   BASE_URL=https://your-app.vercel.app node scripts/check-routes.mjs
 */

const baseUrl = (process.env.BASE_URL ?? "http://127.0.0.1:3000").replace(
  /\/$/,
  "",
);
const locales = ["fr", "en", "ar"];
const allowPendingRoutes = process.argv.includes("--current");

const PENDING_PIVOT_ROUTES = new Set([
  "/projet",
  "/demo",
  "/demo/jury",
  "/call-guardian",
  "/link-checker",
]);

const checks = [
  { path: "/", expected: [200, 307, 308], label: "Root locale redirect" },
  { path: "/api/health", expected: [200, 503], label: "Health API" },
  { path: "/robots.txt", expected: [200], label: "Robots.txt" },
  { path: "/sitemap.xml", expected: [200], label: "Sitemap.xml" },
  { path: "/fr/route-that-does-not-exist-check", expected: [404], label: "Custom 404" },
];

for (const locale of locales) {
  checks.push(
    { path: `/${locale}`, expected: [200], label: `[${locale}] Landing` },
    { path: `/${locale}/projet`, expected: [200], label: `[${locale}] Projet` },
    { path: `/${locale}/demo`, expected: [200], label: `[${locale}] Demo hub` },
    { path: `/${locale}/demo/jury`, expected: [200], label: `[${locale}] Demo jury` },
    { path: `/${locale}/team/manage`, expected: [200], label: `[${locale}] Team manage` },
    { path: `/${locale}/login`, expected: [200], label: `[${locale}] Login` },
    { path: `/${locale}/dashboard`, expected: [200, 307], label: `[${locale}] Dashboard` },
    { path: `/${locale}/call-guardian`, expected: [200, 307], label: `[${locale}] Call Guardian` },
    { path: `/${locale}/coach`, expected: [200, 307], label: `[${locale}] AI Coach` },
    { path: `/${locale}/link-checker`, expected: [200, 307], label: `[${locale}] Link Checker` },
    { path: `/${locale}/transfer`, expected: [200, 307], label: `[${locale}] Transfer` },
    { path: `/${locale}/academy`, expected: [200, 307], label: `[${locale}] Academy` },
    { path: `/${locale}/reports`, expected: [200, 307], label: `[${locale}] Reports` },
    { path: `/${locale}/shield`, expected: [301, 308], label: `[${locale}] Shield -> Link Checker redirect` },
  );
}

let failures = 0;
let passed = 0;
let skipped = 0;

for (const check of checks) {
  const stripped = check.path.replace(/^\/(fr|en|ar)/, "");
  if (allowPendingRoutes && PENDING_PIVOT_ROUTES.has(stripped)) {
    skipped += 1;
    console.log(`SKIP  ${check.path.padEnd(38)} (${check.label} - pending step G-I)`);
    continue;
  }

  const url = `${baseUrl}${check.path}`;
  try {
    const res = await fetch(url, { redirect: "manual" });
    const ok = check.expected.includes(res.status);
    if (ok) {
      passed += 1;
      console.log(`PASS  ${String(res.status).padEnd(4)} ${check.path.padEnd(38)} ${check.label}`);
    } else {
      failures += 1;
      console.error(
        `FAIL  ${String(res.status).padEnd(4)} ${check.path.padEnd(38)} expected ${check.expected.join("/")} (${check.label})`,
      );
    }
  } catch (err) {
    failures += 1;
    console.error(`ERR   ---- ${check.path.padEnd(38)} ${String(err)}`);
  }
}

console.log(`\nRoute audit complete: ${passed} passed, ${skipped} skipped, ${failures} failed (${baseUrl})`);
if (failures > 0) {
  process.exit(1);
}
