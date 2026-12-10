# PROGRESS

Resume point for an interrupted run: read the last unchecked item.

- [x] Inspect images, map 15 characters (see NOTES.md)
- [x] Next.js app in `web/`: theme, 26 pages, 3D fighter, glass shatter, demo auth gating
- [x] Background-removed cut-outs (15 × full/card/thumb webp, 3.2 MB) in `web/public/characters/`; contact sheet `_test/cutouts_contact_sheet.png`
- [x] Pushed to GitHub `main`: https://github.com/Mubeen-cyber10/TekkenDojoAI
- [x] `npm run build` ✓, `tsc` ✓, `eslint` ✓, `npm audit` 0 vulnerabilities
- [x] Playwright: 26 pages × (1440, 390) + gating/login/shatter/select/under-dev/security-header flows + axe: 97 passed, 0 failed
- [ ] Vercel production deploy: blocked (CLI not logged in; anonymous temporary deploy not permitted). Run DEPLOY_STEPS.md, then re-run Playwright with BASE_URL=<live url>
- [ ] Lighthouse performance score: Lighthouse could not record a trace on this machine (NO_NAVSTART on Chrome 1255 / system Chrome). Accessibility, Best Practices, SEO = 100 on every page tested. Run PageSpeed Insights on the live URL after deploy.

## Test results (local production build)
- Playwright: 97 passed / 0 failed (`_test/playwright-results.json`), screenshots in `_test/screenshots/{desktop,mobile,flows}`
- axe (WCAG 2.1 AA, serious/critical): 0 on all 26 pages (`_test/axe/`)
- Lighthouse desktop: A11y 100, Best Practices 100, SEO 100 (/, /characters, /characters/king, /login, /about, /insights). Performance: /about 99 (LCP 0.3 s, TBT 30 ms, CLS 0.001); other pages: trace error, see below.
- Web-vitals proxy (`_test/perf.json`, Playwright Chromium, desktop): LCP 0.3–0.9 s on all pages, CLS 0 (home 0.001). The 3D fighter and sparks start only after load/idle; their setup still costs about 1–2 s of main-thread time after load on home, login and detail.
- npm audit: 0 vulnerabilities (postcss pinned to 8.5.34 via `overrides`)
