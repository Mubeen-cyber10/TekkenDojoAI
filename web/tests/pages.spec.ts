import { expect, test } from "@playwright/test";
import { PAGES, setSession, watchErrors } from "./helpers";

for (const p of PAGES) {
  test(`page ${p.name} renders cleanly`, async ({ page }, info) => {
    await setSession(page, p.auth);
    const errors = watchErrors(page);
    const res = await page.goto(p.path, { waitUntil: "networkidle" });
    if (p.name === "26-404") expect(res?.status()).toBe(404);
    else expect(res?.status()).toBeLessThan(400);
    // wait for transitions + gated content
    await page.waitForTimeout(1600);
    if (p.path === "/coming-soon") await page.waitForTimeout(1500);
    await expect(page.locator("h1").first()).toBeVisible();

    // no horizontal overflow
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, "horizontal overflow px").toBeLessThanOrEqual(1);

    // no broken images
    const broken = await page.evaluate(() =>
      Array.from(document.images).filter((i) => i.complete && i.naturalWidth === 0 && i.loading !== "lazy").map((i) => i.src));
    expect(broken, "broken images").toEqual([]);

    await page.screenshot({ path: `../_test/screenshots/${info.project.name}/${p.name}.png`, fullPage: true });
    const real = p.name === "26-404" ? errors.filter((e) => !e.includes("status of 404")) : errors;
    expect(real, "console/network errors").toEqual([]);
  });
}
