import { test } from "@playwright/test";
import fs from "fs";
import { setSession } from "./helpers";

/** Lighthouse-like web vitals proxy (LCP, CLS, total long-task blocking) measured in Chromium. */
const PATHS = ["/", "/characters", "/characters/king", "/login", "/how-it-works", "/about"];

test.describe("perf", () => {
  test.skip(({ isMobile }) => !!isMobile, "desktop only");
  test("web vitals", async ({ page }) => {
    const rows: Record<string, unknown>[] = [];
    for (const p of PATHS) {
      await setSession(page);
      await page.addInitScript(() => {
        const w = window as unknown as { __v: { lcp: number; cls: number; tbt: number } };
        w.__v = { lcp: 0, cls: 0, tbt: 0 };
        new PerformanceObserver((l) => { for (const e of l.getEntries()) w.__v.lcp = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
        new PerformanceObserver((l) => { for (const e of l.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!e.hadRecentInput) w.__v.cls += e.value; }).observe({ type: "layout-shift", buffered: true });
        new PerformanceObserver((l) => { for (const e of l.getEntries()) w.__v.tbt += Math.max(0, e.duration - 50); }).observe({ type: "longtask", buffered: true });
      });
      await page.goto(p, { waitUntil: "load" });
      await page.waitForTimeout(3000);
      const v = await page.evaluate(() => {
        const n = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;
        const w = window as unknown as { __v: { lcp: number; cls: number; tbt: number } };
        const bytes = performance.getEntriesByType("resource").reduce((s, r) => s + ((r as PerformanceResourceTiming).transferSize || 0), 0);
        return { ttfb: Math.round(n.responseStart), domContentLoaded: Math.round(n.domContentLoadedEventEnd), lcp: Math.round(w.__v.lcp), cls: +w.__v.cls.toFixed(3), tbt: Math.round(w.__v.tbt), kb: Math.round(bytes / 1024) };
      });
      rows.push({ path: p, ...v });
    }
    fs.writeFileSync("../_test/perf.json", JSON.stringify(rows, null, 2));
    console.table(rows);
  });
});
