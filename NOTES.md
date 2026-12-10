# NOTES (decisions, one line each)

- App lives in `web/` (Next.js 15 App Router + TS + Tailwind v4); repo root holds docs + `tools/cutout.py`.
- Node 22 already installed; Python 3.11 venv on E: (`.venv`) for rembg because onnxruntime has no 3.14 wheels.
- npm / pip / model caches redirected to `E:\_cache` (C: is nearly full).
- Remote repo was empty, so code is pushed to `main` (no force push needed).
- Vercel CLI was logged out: deployed with `vercel deploy --temporary` (claimable); exact login commands in DEPLOY_STEPS.md.
- Fonts: Anton (display) + Barlow / Barlow Condensed (body), self-hosted by next/font (OFL).
- 3D fighter is original, built from three.js primitives (no downloaded model), lazy-loaded with a 2D SVG fallback.
- No login-fighter image was provided, so login/signup use the original 3D fighter.
- Demo auth stores only `{name, role, since}` in sessionStorage; passwords are cleared from state right after validation.
- Wrong-login rule: email starting with "wrong"/"fail" or password `wrong1234!`; 3 wrong tries → 15 s cooldown.
- Admin login is a mock: any valid credentials get role "admin"; admin pages require that role.
- Voice input is UI-only (no mic access, Permissions-Policy microphone=()), shows an "under development" note.
- Official "TEKKEN 8" wordmarks in source images are masked out during cut-out; no logos are used on the site.
- Original IMAGES/ are git-ignored (official art, kept local); only optimized webp cut-outs are committed.
- Charts and stats are deterministic demo values (seeded by character id) so they are stable between builds.
- King cut-out: rembg failed on the busy arena background; used OpenCV GrabCut seeded from the isnet mask, plus manual masking of arena light bars. Still the weakest cut-out.
- Only the isnet-general-use model was used (u2net fallbacks skipped: 350 MB more download on a slow link).
- Character images use `unoptimized` next/image (already optimized webp; avoids Vercel image-optimizer quota).
- npm audit: postcss pinned via package.json `overrides` instead of a breaking Next 16 upgrade.
- 3D fighter + sparks mount after window load + idle; mobile (coarse pointer, <768 px) uses the 2D fighter.
- GitHub repo uses SHA-256 object format, so the local repo was initialised with `--object-format=sha256`.
- King/Law/Claudio/Xiaoyu move names + clip counts copied read-only from E:\FYP_Tekken\...\share\<id>\class_list.csv.

## Image mapping (IMAGES file -> character id)

| File | Character |
|---|---|
| download.jpg | jin-kazama |
| download (1).jpg | kazuya |
| download (2).jpg | asuka-kazama |
| download (3).jpg | lili |
| download (4).jpg | nina-williams |
| download (5).jpg | yoshimitsu |
| images.jpg | king |
| images (1).jpg | law |
| images (2).jpg | steve-fox |
| images (3).jpg | claudio |
| images (4).jpg | xiaoyu |
| images (5).jpg | paul-phoenix |
| images (6).jpg | bryan-fury |
| images (7).jpg | alisa |
| images (8).jpg | hwoarang |

Extra / doubtful images: none extra. No `login-fighter` image. Weak sources: claudio (images (3)) and alisa (images (7)) are head-and-shoulder portraits, not full body; king (images.jpg) has a busy arena background; all sources are small (171–738 px).
