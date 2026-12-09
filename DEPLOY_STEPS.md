# DEPLOY STEPS (Vercel)

The code is on GitHub: https://github.com/Mubeen-cyber10/TekkenDojoAI (branch `main`, app in `web/`).
The Vercel CLI on this machine is **not logged in**, and an anonymous temporary deploy was not allowed,
so the production deploy needs one login. Two options:

## Option A: Vercel CLI (about 3 minutes)
Run in PowerShell:

```powershell
cd E:\TekkenDojoAi-UI\web
```
```powershell
vercel login
```
```powershell
vercel link --yes --project TekkenDojoAI
```
```powershell
vercel deploy --prod --yes
```
The last command prints the live URL (https://tekkendojoai.vercel.app or similar). Put it in DEPLOY.md.

## Option B: Vercel dashboard (no CLI)
1. https://vercel.com/new → Import Git Repository → `Mubeen-cyber10/TekkenDojoAI`.
2. Project name: `TekkenDojoAI`. **Root Directory: `web`**. Framework: Next.js (auto).
3. No environment variables are needed. Click Deploy.
Every later push to `main` redeploys automatically.

## After deploying: verify
```powershell
cd E:\TekkenDojoAi-UI\web
```
```powershell
$env:BASE_URL="https://YOUR-URL.vercel.app"; $env:PLAYWRIGHT_BROWSERS_PATH="E:\_cache\ms-playwright"; npx playwright test
```
