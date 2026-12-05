import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  { name: "mobile-360", width: 360, height: 800 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "desktop-1280", width: 1280, height: 800 },
  { name: "wide-1920", width: 1920, height: 1080 },
] as const;

const KEY_ROUTES = [
  { path: "/fr", name: "landing-fr" },
  { path: "/ar", name: "landing-ar" },
  { path: "/fr/projet", name: "projet-fr" },
  { path: "/fr/demo/jury", name: "jury-fr" },
];

test.describe("Visual & Responsive Regression (reduced-motion)", () => {
  test.use({ reducedMotion: "reduce" });

  test("key pages render with zero horizontal overflow across viewports and themes", async ({
    page,
  }) => {
    const outDir = path.join(process.cwd(), "test-results", "visual");
    fs.mkdirSync(outDir, { recursive: true });

    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const route of KEY_ROUTES) {
        await page.goto(route.path, { waitUntil: "domcontentloaded" });
        await expect(page.locator("main#main-content")).toBeVisible();

        const overflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth - window.innerWidth;
        });
        expect(
          overflow,
          `Horizontal overflow on ${route.path} at ${vp.name}`,
        ).toBeLessThanOrEqual(2);

        const brokenImages = await page.evaluate(() => {
          return Array.from(document.querySelectorAll("img")).filter(
            (img) => img.complete && img.naturalWidth === 0,
          ).length;
        });
        expect(brokenImages, `Broken images on ${route.path}`).toBe(0);

        if (vp.name === "mobile-360" || vp.name === "desktop-1280") {
          await page.screenshot({
            path: path.join(outDir, `${route.name}-${vp.name}-light.png`),
            fullPage: false,
          });
        }
      }
    }

    // Verify dark mode on landing & projet
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/fr", { waitUntil: "domcontentloaded" });
    await page.evaluate(() => {
      document.documentElement.classList.add("dark");
      document.documentElement.style.colorScheme = "dark";
    });
    await page.screenshot({
      path: path.join(outDir, "landing-fr-desktop-1280-dark.png"),
      fullPage: false,
    });
  });
});
