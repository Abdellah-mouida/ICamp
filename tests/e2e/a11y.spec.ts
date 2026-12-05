import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PUBLIC_ROUTES = [
  "/fr",
  "/ar",
  "/fr/projet",
  "/ar/projet",
  "/fr/demo",
  "/fr/demo/jury",
  "/en/login",
  "/fr/team/manage",
];

const APP_ROUTES = [
  "/fr/dashboard",
  "/ar/dashboard",
  "/fr/link-checker",
  "/fr/call-guardian",
  "/fr/coach",
  "/fr/transfer",
  "/fr/academy",
  "/fr/reports",
];

test.describe("Vigilance IA Accessibility & RTL Audit", () => {
  for (const route of PUBLIC_ROUTES) {
    test(`public route ${route} has zero critical/serious axe violations in light & dark`, async ({
      page,
    }) => {
      await page.goto(route, { waitUntil: "networkidle" });
      await expect(page.locator("main#main-content")).toBeVisible();
      await page.waitForTimeout(420);
      if (route.startsWith("/ar")) {
        await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
      }

      const lightResults = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa"])
        .analyze();
      const lightSevere = lightResults.violations.filter(
        (v) => v.impact === "critical" || v.impact === "serious",
      );
      expect(lightSevere, `Light axe on ${route}`).toEqual([]);

      await page.evaluate(() => {
        document.documentElement.classList.add("dark");
        document.documentElement.style.colorScheme = "dark";
      });
      await page.waitForTimeout(420);
      const darkResults = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa"])
        .analyze();
      const darkSevere = darkResults.violations.filter(
        (v) => v.impact === "critical" || v.impact === "serious",
      );
      expect(darkSevere, `Dark axe on ${route}`).toEqual([]);
    });
  }

  test("app routes pass axe in light and dark mode after guest session", async ({
    page,
  }) => {
    const guestRes = await page.request.post("/api/demo/guest", {
      data: { action: "start" },
    });
    expect(guestRes.ok()).toBe(true);

    for (const route of APP_ROUTES) {
      await page.goto(route, { waitUntil: "networkidle" });
      await expect(page.locator("main#main-content")).toBeVisible();
      await page.waitForTimeout(420);
      if (route.startsWith("/ar")) {
        await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
      }

      const lightResults = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa"])
        .analyze();
      const lightSevere = lightResults.violations.filter(
        (v) => v.impact === "critical" || v.impact === "serious",
      );
      expect(lightSevere, `Light axe on ${route}`).toEqual([]);

      await page.evaluate(() => {
        document.documentElement.classList.add("dark");
        document.documentElement.style.colorScheme = "dark";
      });
      await page.waitForTimeout(420);
      const darkResults = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa"])
        .analyze();
      const darkSevere = darkResults.violations.filter(
        (v) => v.impact === "critical" || v.impact === "serious",
      );
      expect(darkSevere, `Dark axe on ${route}`).toEqual([]);

      await page.evaluate(() => {
        document.documentElement.classList.remove("dark");
        document.documentElement.style.colorScheme = "light";
      });
      await page.waitForTimeout(420);
    }
  });
});
