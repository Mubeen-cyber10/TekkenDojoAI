# DEPLOY

- **Live (Vercel production):** https://tekkendojoai.vercel.app
- Vercel project: `tekkendojoai` (account mubeen-cyber10), root directory `web/`
- GitHub: https://github.com/Mubeen-cyber10/TekkenDojoAI (branch `main`)

## Redeploy
```powershell
cd E:\TekkenDojoAi-UI\web
```
```powershell
vercel deploy --prod --yes
```

## Live verification (2026-12-10)
- Playwright against the live URL: 26 pages × desktop/mobile + axe all pass; flow tests (gating, wrong-login shatter, correct-login redirect, 15 character cards, under-dev modals, admin role, security headers) 18/18 pass.
- Home: 3D fighter renders in WebGL mode, Anton/Barlow fonts load, 8/8 images load, 0 console errors.
- PageSpeed Insights: anonymous API daily quota was exhausted; run manually at https://pagespeed.web.dev/ with the live URL.
