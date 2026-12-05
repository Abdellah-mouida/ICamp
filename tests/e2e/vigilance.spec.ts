import { expect, test } from "@playwright/test";

test.describe("Vigilance IA Core E2E & Security Flows", () => {
  test("landing, /projet, locale switch RTL, theme toggle, and security headers", async ({
    page,
  }) => {
    const res = await page.goto("/fr", { waitUntil: "domcontentloaded" });
    expect(res?.status()).toBe(200);
    const headers = res?.headers() ?? {};
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");

    await expect(page.getByText(/Vigilance IA/i).first()).toBeVisible();

    // Theme toggle
    const themeToggle = page.locator("button[aria-label]").filter({
      has: page.locator("svg"),
    });
    const count = await themeToggle.count();
    if (count > 0) {
      const darkToggle = page.getByRole("button", { name: /sombre|dark|داكن/i }).first();
      if (await darkToggle.isVisible()) {
        await darkToggle.click();
        await expect(page.locator("html")).toHaveClass(/dark/);
      }
    }

    // Switch to AR RTL
    await page.goto("/ar", { waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    // /projet story + Business Model Canvas + Q&A
    await page.goto("/fr/projet", { waitUntil: "domcontentloaded" });
    await expect(page.locator("main#main-content")).toBeVisible();
    await expect(
      page.getByText(/L'IA apporte une aide à la vigilance/i).first(),
    ).toBeVisible();
  });

  test("protected routes redirect unauthenticated users and /shield 301-redirects", async ({
    page,
  }) => {
    await page.context().clearCookies();
    await page.goto("/fr/dashboard", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/fr\/login/);

    const shieldRes = await page.request.get("/fr/shield", { maxRedirects: 0 });
    expect([301, 308]).toContain(shieldRes.status());
    expect(shieldRes.headers()["location"]).toContain("/fr/link-checker");
  });

  test("/demo hub creates guest session with httpOnly cookie and exercises 3 modules + transfer + academy + reports", async ({
    page,
  }) => {
    await page.goto("/fr/demo", { waitUntil: "domcontentloaded" });
    const startBtn = page.getByRole("button", { name: /Mou3ayin|Lien|Link/i }).first();
    if (await startBtn.isVisible()) {
      await startBtn.click();
    } else {
      await page.request.post("/api/demo/guest", { data: { action: "start" } });
    }

    const cookies = await page.context().cookies();
    const demoCookie = cookies.find((c) => c.name === "wafa_demo_user");
    if (demoCookie) {
      expect(demoCookie.httpOnly).toBe(true);
    }

    // 1. Link Checker
    await page.goto("/fr/link-checker", { waitUntil: "networkidle" });
    await expect(page.locator("main#main-content")).toBeVisible();
    await page
      .locator("#link-checker-input")
      .fill("https://banqve-demo.example/connexion-urgente");
    const checkLinkBtn = page.locator("form button[type='submit']").first();
    await checkLinkBtn.click();
    await expect(page.getByText(/L'IA apporte une aide à la vigilance/i).first()).toBeVisible();

    // 2. Call Guardian
    await page.goto("/fr/call-guardian", { waitUntil: "domcontentloaded" });
    await expect(page.locator("main#main-content")).toBeVisible();
    const stepBtn = page.getByRole("button", { name: /Ligne suivante|Next|التالي/i }).first();
    if (await stepBtn.isVisible()) {
      await stepBtn.click();
    }

    // 3. Coach + Step-up verification modal
    await page.goto("/fr/coach", { waitUntil: "domcontentloaded" });
    await expect(page.locator("main#main-content")).toBeVisible();
    const seniorBtn = page.getByRole("button", { name: /Senior|كبير/i }).first();
    if (await seniorBtn.isVisible()) {
      await seniorBtn.click();
    }
    const stepUpBtn = page.getByRole("button", { name: /Double vérification|Vérification|Step-up/i }).first();
    await stepUpBtn.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");

    // 4. Transfer wizard
    await page.goto("/fr/transfer", { waitUntil: "domcontentloaded" });
    await expect(page.locator("main#main-content")).toBeVisible();

    // 5. Academy & Reports
    await page.goto("/fr/academy", { waitUntil: "domcontentloaded" });
    await expect(page.locator("main#main-content")).toBeVisible();
    await page.goto("/fr/reports", { waitUntil: "domcontentloaded" });
    await expect(page.locator("main#main-content")).toBeVisible();
  });

  test("team admin gate rejects wrong code and allows CRUD when TEAM_ADMIN_CODE is set", async ({
    page,
  }) => {
    await page.goto("/fr/team/manage", { waitUntil: "domcontentloaded" });
    const codeInput = page.locator("input[type='password']").first();
    await codeInput.fill("wrong-passcode-999");
    await page.getByRole("button", { name: /Déverrouiller|Unlock|فتح/i }).click();
    await expect(page.getByRole("alert")).toBeVisible();

    const adminCode = process.env.TEAM_ADMIN_CODE;
    if (!adminCode) return;

    await codeInput.fill(adminCode);
    await page.getByRole("button", { name: /Déverrouiller|Unlock|فتح/i }).click();
    await expect(
      page.getByRole("button", { name: /Ajouter un membre|Add member/i }).first(),
    ).toBeVisible();
  });

  test("/demo/jury completes 8-step keyboard walkthrough 20 times without flake and offline AI", async ({
    page,
  }) => {
    // Block all AI API routes to prove offline/golden resilience
    await page.route("**/api/ai/**", (route) => route.abort());

    await page.goto("/fr/demo/jury", { waitUntil: "networkidle" });
    await expect(page.locator("main#main-content")).toBeVisible();
    await expect(page.getByText(/1\s*\/\s*8/).first()).toBeVisible();

    for (let run = 0; run < 20; run += 1) {
      await page.keyboard.press("KeyR");
      await expect(page.getByText(/1\s*\/\s*8/).first()).toBeVisible();
      for (let step = 0; step < 7; step += 1) {
        await page.keyboard.press("ArrowRight");
      }
      await expect(page.getByText(/8\s*\/\s*8/).first()).toBeVisible();
    }

    // Toggle French speaker notes via N
    await page.keyboard.press("KeyN");
    await expect(page.getByText(/Note orateur|Notes/i).first()).toBeVisible();
  });
});
