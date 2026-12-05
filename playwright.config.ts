import "dotenv/config";
import fs from "node:fs";
import { defineConfig, devices } from "@playwright/test";

const systemChromium = fs.existsSync("/usr/bin/chromium")
  ? "/usr/bin/chromium"
  : undefined;

const baseURL = process.env.PLAYWRIGHT_BASE_URL || "http://127.0.0.1:3100";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 45_000,
  retries: process.env.CI ? 2 : 0,
  use: {
    baseURL,
    trace: "on-first-retry",
    launchOptions: systemChromium ? { executablePath: systemChromium } : undefined,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "mobile",
      use: {
        ...devices["Pixel 5"],
        viewport: { width: 390, height: 844 },
      },
    },
  ],
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        command: "pnpm start -p 3100",
        url: "http://127.0.0.1:3100/fr",
        reuseExistingServer: true,
        timeout: 60_000,
      },
});
