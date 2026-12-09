import { defineConfig } from "@playwright/test";

const BASE = process.env.BASE_URL || "http://localhost:3100";

export default defineConfig({
  testDir: "./tests",
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  workers: 4,
  reporter: [["list"], ["json", { outputFile: "../_test/playwright-results.json" }]],
  outputDir: "../_test/pw-artifacts",
  use: { baseURL: BASE, trace: "off", video: "off", screenshot: "only-on-failure" },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 }, browserName: "chromium" } },
    { name: "mobile", use: { viewport: { width: 390, height: 844 }, browserName: "chromium", isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
  ],
  webServer: process.env.BASE_URL ? undefined : { command: "npm run start -- -p 3100", url: BASE, reuseExistingServer: true, timeout: 120_000 },
});
