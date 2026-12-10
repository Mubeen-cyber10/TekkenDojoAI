import { expect, test } from "@playwright/test";
import { GATED, setSession } from "./helpers";

const IDS = ["king", "law", "steve-fox", "claudio", "xiaoyu", "paul-phoenix", "bryan-fury", "alisa", "jin-kazama", "kazuya", "asuka-kazama", "lili", "nina-williams", "hwoarang", "yoshimitsu"];

test.describe("flows", () => {
  test.skip(({ isMobile }) => !!isMobile, "flows run on desktop");

  for (const path of GATED) {
    test(`gate ${path} → login → back`, async ({ page }) => {
      await setSession(page);
      await page.goto(path);
      await page.waitForURL(/\/login\?next=/);
      expect(decodeURIComponent(page.url())).toContain(`next=${path}`);
      await expect(page.getByText("Sign in to continue.")).toBeVisible();
      await page.fill("#email", "player@example.com");
      await page.fill("#pw", "GoodPass1!");
      await page.click("button[type=submit]");
      await page.waitForURL((u) => u.pathname === path, { timeout: 20_000 });
      await expect(page.locator("h1").first()).toBeVisible();
    });
  }

  test("public pages need no login", async ({ page }) => {
    await setSession(page);
    for (const p of ["/", "/characters", "/characters/law", "/how-it-works", "/about"]) {
      await page.goto(p);
      expect(new URL(page.url()).pathname).toBe(p);
    }
  });

  test("wrong login → punch + glass shatter → error, then correct login redirects", async ({ page }) => {
    await setSession(page);
    await page.goto("/login");
    await page.waitForTimeout(1500);
    await page.fill("#email", "wrong@example.com");
    await page.fill("#pw", "whatever123");
    await page.click("button[type=submit]");
    await expect(page.locator("[data-testid=glass-shatter]")).toBeVisible({ timeout: 8000 });
    await page.waitForTimeout(250);
    await page.screenshot({ path: "../_test/screenshots/flows/login-shatter-1-cracks.png" });
    await page.waitForTimeout(700);
    await page.screenshot({ path: "../_test/screenshots/flows/login-shatter-2-shards.png" });
    await expect(page.getByTestId("login-error")).toHaveText(/Wrong details\. Try again\./, { timeout: 8000 });
    await page.screenshot({ path: "../_test/screenshots/flows/login-shatter-3-error.png" });
    // password rule wrong1234!
    await page.fill("#email", "someone@example.com");
    await page.fill("#pw", "wrong1234!");
    await page.click("button[type=submit]");
    await expect(page.locator("[data-testid=glass-shatter]")).toBeVisible({ timeout: 8000 });
    await expect(page.getByTestId("login-error")).toBeVisible({ timeout: 8000 });
    // correct
    await page.fill("#email", "someone@example.com");
    await page.fill("#pw", "RightPass1!");
    await page.click("button[type=submit]");
    await page.waitForTimeout(1200);
    await page.screenshot({ path: "../_test/screenshots/flows/login-success-open.png" });
    await page.waitForURL(/\/chat/, { timeout: 15_000 });
  });

  test("login validation errors", async ({ page }) => {
    await setSession(page);
    await page.goto("/login");
    await page.click("button[type=submit]");
    await expect(page.locator("#email-err")).toBeVisible();
    await page.fill("#email", "bad-email");
    await page.click("button[type=submit]");
    await expect(page.locator("#email-err")).toContainText("valid email");
  });

  test("signup validation + success", async ({ page }) => {
    await setSession(page);
    await page.goto("/signup");
    await expect(page.getByText("Demo only: details are not saved yet.")).toBeVisible();
    await page.click("button[type=submit]");
    await expect(page.locator("#username-err")).toBeVisible();
    await expect(page.locator("#terms-err")).toBeVisible();
    await page.fill("#username", "kingfan_1");
    await page.fill("#email", "fan@example.com");
    await page.fill("#pw", "Strong#Pass12");
    await page.fill("#confirm", "Strong#Pass1");
    await page.check("#terms");
    await page.click("button[type=submit]");
    await expect(page.locator("#confirm-err")).toContainText("do not match");
    await page.fill("#confirm", "Strong#Pass12");
    await page.click("button[type=submit]");
    await page.waitForURL(/\/chat/, { timeout: 15_000 });
    // password must not be persisted anywhere
    const stored = await page.evaluate(() => JSON.stringify({ ...sessionStorage }) + JSON.stringify({ ...localStorage }) + document.cookie);
    expect(stored).not.toContain("Strong#Pass12");
  });

  test("character select: 15 cards, each opens correct detail with matching image", async ({ page }) => {
    await setSession(page);
    await page.goto("/characters");
    const cards = page.locator("[data-card]");
    await expect(cards).toHaveCount(15);
    for (const id of IDS) {
      await page.goto("/characters");
      await page.locator(`[data-card="${id}"]`).click();
      await page.waitForURL(`**/characters/${id}`);
      const img = page.locator(`img[data-character="${id}"]`).first();
      await expect(img).toBeVisible();
      await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), { message: `${id} image loaded`, timeout: 15_000 }).toBe(true);
    }
  });

  test("character select keyboard navigation", async ({ page }) => {
    await setSession(page);
    await page.goto("/characters");
    await page.locator('[data-card="king"]').focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Enter");
    await page.waitForURL("**/characters/steve-fox");
  });

  const DEV_FORMS: { path: string; fill: (p: import("@playwright/test").Page) => Promise<void> }[] = [
    { path: "/chat", fill: async (p) => { await p.fill("#msg", "How do I beat King?"); } },
    { path: "/counter-strategy", fill: async (p) => { await p.selectOption("#me", "law"); await p.selectOption("#opp", "king"); await p.selectOption("#level", "Beginner"); await p.getByText("Punishes", { exact: true }).click(); } },
    { path: "/game-plan", fill: async (p) => { await p.selectOption("#me", "law"); await p.selectOption("#opp", "king"); await p.selectOption("#rounds", "First to 3 rounds"); await p.selectOption("#tendency", "Not sure"); } },
    { path: "/recommend", fill: async (p) => { await p.selectOption("#exp", "Casual"); await p.selectOption("#style", "Grappler"); } },
  ];
  for (const f of DEV_FORMS) {
    test(`under-development modal on ${f.path}`, async ({ page }) => {
      await setSession(page, "player");
      await page.goto(f.path);
      await page.waitForTimeout(800);
      await f.fill(page);
      await page.locator("form button[type=submit]").first().click();
      await expect(page.getByText("This feature is under development")).toBeVisible({ timeout: 10_000 });
      await page.screenshot({ path: `../_test/screenshots/flows/under-dev${f.path.replace(/\//g, "-")}.png` });
    });
  }

  test("admin pages require admin role", async ({ page }) => {
    await setSession(page, "player");
    await page.goto("/admin/models");
    await page.waitForURL(/\/admin\/login\?next=/);
  });

  test("security headers present", async ({ page }) => {
    const res = await page.goto("/");
    const h = res!.headers();
    expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(h["x-frame-options"]).toBe("DENY");
    expect(h["referrer-policy"]).toBeTruthy();
    expect(h["permissions-policy"]).toContain("camera=()");
  });
});
