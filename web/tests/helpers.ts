import type { Page } from "@playwright/test";

export const PAGES: { path: string; name: string; auth?: "player" | "admin" }[] = [
  { path: "/", name: "01-home" },
  { path: "/characters", name: "02-characters" },
  { path: "/characters/king", name: "03-character-detail-king" },
  { path: "/how-it-works", name: "04-how-it-works" },
  { path: "/about", name: "05-about" },
  { path: "/signup", name: "06-signup" },
  { path: "/login", name: "07-login" },
  { path: "/forgot-password", name: "08-forgot-password" },
  { path: "/chat", name: "09-chat", auth: "player" },
  { path: "/counter-strategy", name: "10-counter-strategy", auth: "player" },
  { path: "/game-plan", name: "11-game-plan", auth: "player" },
  { path: "/recommend", name: "12-recommend", auth: "player" },
  { path: "/insights", name: "13-insights", auth: "player" },
  { path: "/video-analysis", name: "14-video-analysis", auth: "player" },
  { path: "/account", name: "15-account", auth: "player" },
  { path: "/admin/login", name: "16-admin-login" },
  { path: "/admin", name: "17-admin-dashboard", auth: "admin" },
  { path: "/admin/ingest", name: "18-admin-ingest", auth: "admin" },
  { path: "/admin/analyze", name: "19-admin-analyze", auth: "admin" },
  { path: "/admin/patterns", name: "20-admin-patterns", auth: "admin" },
  { path: "/admin/dataset", name: "21-admin-dataset", auth: "admin" },
  { path: "/admin/models", name: "22-admin-models", auth: "admin" },
  { path: "/admin/matches", name: "23-admin-matches", auth: "admin" },
  { path: "/coming-soon", name: "24-coming-soon" },
  { path: "/under-development", name: "25-under-development" },
  { path: "/this-page-does-not-exist", name: "26-404" },
];

export const GATED = ["/chat", "/counter-strategy", "/game-plan", "/recommend", "/insights", "/video-analysis"];

export async function setSession(page: Page, role?: "player" | "admin") {
  await page.addInitScript((r) => {
    sessionStorage.setItem("tdai_loaded", "1");
    if (r) sessionStorage.setItem("tdai_demo_session", JSON.stringify({ name: "tester", role: r, since: Date.now() }));
  }, role ?? null);
}

/** Collects console errors + failed requests for a page. */
export function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(`console: ${m.text()}`); });
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("response", (r) => { if (r.status() >= 400 && !r.url().includes("this-page-does-not-exist")) errors.push(`http ${r.status()}: ${r.url()}`); });
  return errors;
}
