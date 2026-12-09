import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import fs from "fs";
import { PAGES, setSession } from "./helpers";

test.describe("axe accessibility", () => {
  test.skip(({ isMobile }) => !!isMobile, "desktop only");
  for (const p of PAGES) {
    test(`axe ${p.name}`, async ({ page }) => {
      await setSession(page, p.auth);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(p.path, { waitUntil: "networkidle" });
      await page.waitForTimeout(p.path === "/coming-soon" ? 2600 : 900);
      const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      const bad = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      fs.mkdirSync("../_test/axe", { recursive: true });
      fs.writeFileSync(`../_test/axe/${p.name}.json`, JSON.stringify(r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.slice(0, 5).map((n) => n.target.join(" ")) })), null, 2));
      expect(bad.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
    });
  }
});
