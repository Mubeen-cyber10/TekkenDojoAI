# CREDITS & LICENSES

## Runtime libraries (shipped in the website)
| Library | Version | License | Used for |
|---|---|---|---|
| next | 15.5.29 | MIT | App framework (App Router) |
| react / react-dom | 19.1.0 | MIT | UI |
| tailwindcss | 4.3.5 | MIT | Styling |
| three | 0.187.0 | MIT | 3D rendering |
| @react-three/fiber | 9.8.2 | MIT | React renderer for three.js |
| @react-three/drei | 10.7.9 | MIT | ContactShadows helper |
| framer-motion | 15.0.2 | MIT | Page/slash transitions, modals |
| gsap | 3.15.1 | GSAP Standard "no charge" license (https://gsap.com/standard-license) | Hero text reveal. Not MIT/Apache/CC0; kept because GSAP was explicitly requested in the stack. Free for this use; can be swapped for framer-motion in one file (`web/src/app/_home/HomeHero.tsx`). |
| lenis | 1.3.30 | MIT | Smooth scroll |
| @tsparticles/react, @tsparticles/slim, @tsparticles/engine | 4.6.0 | MIT | Foreground sparks |
| recharts | 3.11.3 | MIT | Charts |

## Dev / test tools (not shipped)
| Tool | License |
|---|---|
| @playwright/test | Apache-2.0 |
| @axe-core/playwright | MPL-2.0 (test-only, not distributed with the site) |
| lighthouse | Apache-2.0 |
| eslint, typescript | MIT / Apache-2.0 |

## Image processing (local tooling, `tools/cutout.py`)
| Tool | License |
|---|---|
| rembg 2.0.91 (models: isnet-general-use, u2net, u2net_human_seg) | MIT (models: Apache-2.0 / MIT per upstream repos) |
| onnxruntime 1.32 | MIT |
| opencv-python-headless | Apache-2.0 |
| Pillow | MIT-CMU (HPND) |
| NumPy | BSD-3-Clause |
| PyMatting | MIT |

## Fonts
| Font | License | Source |
|---|---|---|
| Anton | SIL OFL 1.1 | Google Fonts via next/font (self-hosted at build) |
| Barlow, Barlow Condensed | SIL OFL 1.1 | Google Fonts via next/font (self-hosted at build) |

## Art & assets
- Character images: supplied by the project team (`IMAGES/`), background-removed locally. No images, logos or models were downloaded from the web.
- 3D fighter, 2D fighter silhouette, logo mark, smoke/ember/spotlight backgrounds, glass-shatter effect, custom cursor, textures (SVG noise): original code written for this project.
- Character names belong to their respective owners. Unofficial FYP project. Not affiliated with Bandai Namco.
