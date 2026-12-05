import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const PORT = 3102;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const CHROME_PATH = process.env.CHROME_PATH || "/usr/bin/chromium";

const ROUTES = [
  "/fr",
  "/fr/projet",
  "/fr/demo",
  "/fr/keno-link",
  "/fr/keno-call",
  "/fr/keno-pause",
  "/fr/bank",
];

async function waitForServer(url, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${url}/api/health`);
      if (res.ok || res.status === 503) return;
    } catch {
      // keep polling
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error("Server failed to start in time");
}

async function getGuestCookieHeader(baseUrl) {
  const res = await fetch(`${baseUrl}/api/demo/guest`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "start" }),
  });
  const setCookie = res.headers.get("set-cookie");
  if (!setCookie) return "";
  return setCookie.split(";")[0];
}

async function main() {
  const server = spawn("pnpm", ["exec", "next", "start", "-p", String(PORT)], {
    stdio: "ignore",
    env: { ...process.env, NODE_ENV: "production" },
  });

  try {
    await waitForServer(BASE_URL);
    const cookieHeader = await getGuestCookieHeader(BASE_URL);
    const results = [];

    for (const route of ROUTES) {
      const outPath = path.join(
        "/tmp/opencode",
        `lh-${route.replace(/[^a-z0-9]/gi, "_")}.json`,
      );
      const args = [
        "lighthouse",
        `${BASE_URL}${route}`,
        `--chrome-path=${CHROME_PATH}`,
        '--chrome-flags=--headless=new --no-sandbox --disable-gpu',
        "--only-categories=performance,accessibility",
        "--form-factor=mobile",
        "--throttling-method=simulate",
        "--output=json",
        `--output-path=${outPath}`,
        "--quiet",
      ];
      if (cookieHeader) {
        args.push(`--extra-headers=${JSON.stringify({ Cookie: cookieHeader })}`);
      }

      execFileSync("pnpm", ["exec", ...args], {
        stdio: "pipe",
        timeout: 120000,
      });

      const report = JSON.parse(fs.readFileSync(outPath, "utf8"));
      const perf = Math.round((report.categories.performance?.score ?? 0) * 100);
      const a11y = Math.round((report.categories.accessibility?.score ?? 0) * 100);
      const cls = report.audits["cumulative-layout-shift"]?.numericValue ?? 0;
      const lcpMs = Math.round(
        report.audits["largest-contentful-paint"]?.numericValue ?? 0,
      );
      results.push({ route, perf, a11y, cls: Number(cls.toFixed(3)), lcpMs });
      console.log(
        `${route.padEnd(20)} Perf=${perf}  A11y=${a11y}  CLS=${cls.toFixed(3)}  LCP=${lcpMs}ms`,
      );
    }

    const failed = results.filter((r) => r.perf < 90 || r.a11y < 95 || r.cls > 0.05);
    console.log(JSON.stringify({ results, failedCount: failed.length }, null, 2));
    if (failed.length > 0) {
      process.exitCode = 1;
    }
  } finally {
    server.kill("SIGTERM");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
