#!/usr/bin/env node

/**
 * Route manifest verification script for Keno ("La pause qui vous protège.").
 * Usage:
 *   BASE_URL=http://127.0.0.1:3000 node scripts/check-routes.mjs
 *   BASE_URL=https://your-app.vercel.app node scripts/check-routes.mjs
 */

const baseUrl = (process.env.BASE_URL ?? "http://127.0.0.1:3000").replace(
  /\/$/,
  "",
);
const locales = ["fr", "en", "ar"];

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
    { path: `/${locale}/bank`, expected: [200, 307], label: `[${locale}] Banque Démo` },
    { path: `/${locale}/keno-call`, expected: [200, 307], label: `[${locale}] Keno Call` },
    { path: `/${locale}/keno-link`, expected: [200, 307], label: `[${locale}] Keno Link & QR` },
    { path: `/${locale}/keno-pause`, expected: [200, 307], label: `[${locale}] Keno Pause` },
    { path: `/${locale}/transfer`, expected: [200, 307], label: `[${locale}] Transfer` },
    { path: `/${locale}/ask`, expected: [200, 307], label: `[${locale}] Demander à Keno` },
    { path: `/${locale}/academy`, expected: [200, 307], label: `[${locale}] Academy` },
    { path: `/${locale}/reports`, expected: [200, 307], label: `[${locale}] Reports` },
    { path: `/${locale}/shield`, expected: [301, 308], label: `[${locale}] 301 Shield -> Keno Link` },
    { path: `/${locale}/link-checker`, expected: [301, 308], label: `[${locale}] 301 Link Checker -> Keno Link` },
    { path: `/${locale}/call-guardian`, expected: [301, 308], label: `[${locale}] 301 Call Guardian -> Keno Call` },
    { path: `/${locale}/coach`, expected: [301, 308], label: `[${locale}] 301 Coach -> Ask Keno` },
    { path: `/${locale}/dashboard`, expected: [301, 308], label: `[${locale}] 301 Dashboard -> Bank` },
  );
}

let failures = 0;
let passed = 0;

for (const check of checks) {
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

console.log(`\nRoute audit complete: ${passed} passed, ${failures} failed (${baseUrl})`);
if (failures > 0) {
  process.exit(1);
}
