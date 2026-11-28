# Kapxha Dynamics — Website

Website for **Kapxha Dynamics Private Limited** (Jaipur, India), the company behind **ARISMONO**, a hardware-agnostic cognitive layer for autonomous defence robotics.

## Pages

| Route               | Purpose                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------ |
| `/`                 | Scroll-driven 3D hero, the problem, ARISMONO's six layers, four systems, backers           |
| `/technology`       | Short overview: ARISMONO and the four systems                                              |
| `/technology/arismono` | The cognitive core: approach, six layers, platforms, systems                            |
| `/technology/:id`   | `autonomous-mind`, `portable-interceptor`, `tactical-rover`, `nano-swarm`                  |
| `/about`            | Company facts, principles, team (names and roles), backing and partnerships                |
| `/join-us`          | Apply by area of work (pre-filled email), hiring steps, FAQ; openings when listed           |
| `/contact`          | Enquiry form (opens the visitor's email app), direct details, FAQ                          |

Old addresses (`/company`, `/research`, `/solutions`, `/newsroom`) redirect to the closest current page.

## The home hero

Scrolling drives one 3D scene through three chapters:

1. **A mind for the machine** — four quadcopters flying in formation over a wave field
2. **Many aircraft. One mind.** — the formation opens into a linked mesh
3. **One core. Any body.** — the aircraft dissolve into points that assemble a humanoid

The drones and robot are modelled in code ([`src/three/models.ts`](src/three/models.ts)) from smooth lofted surfaces and lit as hardware with [three.js](https://threejs.org); [`src/three/heroScene.ts`](src/three/heroScene.ts) animates them. There are no model or texture files. They are generic forms, not drawings of company products.

- Motion is continuous with scroll: the aircraft fly in, bank as they move, open into a mesh, dematerialise into particles, and a scan reveals the robot.
- Loaded on demand (about 150 kB gzipped), only on the home page. Shaders are compiled before the first frame, it pauses off-screen and in hidden tabs, and it lowers its resolution if frames run slow.
- Visitors who prefer reduced motion, use data saver, have very weak hardware or lack hardware WebGL get still frames from [`public/hero/`](public/hero) with the same three chapters.
- `?hero=3d` or `?hero=still` forces either mode.
- The still frames are screenshots of the scene. Re-capture them if you change how it looks.

## Brand

The logo in [`public/brand/`](public/brand) is cropped from the company's supplied artwork. It is served as plain images and inverted to warm white on the dark theme. The header uses the mark and wordmark (with the mark's fine lines slightly thickened for small sizes); the footer and share image use the full version with the tagline.

## Tech stack

React 19, TypeScript, Vite (route-level code splitting), Tailwind CSS v4, Motion, three.js, React Router, Geist fonts (self-hosted) and Playwright.

## Getting started

Requires Node.js 20.19+ or 22.12+.

```bash
git clone https://github.com/maskeddefender/kapxha-dynamics-website.git
cd kapxha-dynamics-website
npm install
npm run dev
```

| Script                  | Description                                                               |
| ----------------------- | ------------------------------------------------------------------------- |
| `npm run dev`           | Development server at <http://localhost:5173>                             |
| `npm run build`         | Type-check and create a production build in `dist/`                       |
| `npm run preview`       | Serve the production build locally (with the production security headers) |
| `npm run typecheck`     | TypeScript only                                                           |
| `npm run test:e2e`      | Build, then run routes, theme and layout tests in headless Chromium       |
| `npm run test:e2e:fast` | Same, without rebuilding. Append `routes`, `theme` or `layout` for one    |

First time only: `npx playwright install chromium`. Set `E2E_SHOTS=1` to save screenshots to `e2e/.out/`.

## Project structure

```
src/
├── components/   Header, Footer, Logo, ThemeToggle, CognitiveLoop, Spotlight, PageHero, SceneCard, Media…
├── sections/     Hero, Problem, Cognition, Systems, TeamList, Backers, CtaBand
├── pages/        One file per route
├── content/
│   ├── site.ts   Company details, hero story, problem, ARISMONO, systems, team, careers, navigation
│   ├── pages.ts  Principles, enquiry types, FAQs
│   └── media.ts  Media manifest
├── three/        Hero scene and procedural models
├── lib/          theme.ts, text.ts
└── index.css     Theme tokens, typography, hover and drafting utilities
public/           icons, brand/, og.png, hero stills, robots.txt, sitemap.xml, theme-init.js, media/
e2e/              Playwright suites and runner
```

## Updating content

- **Copy and data:** [`src/content/site.ts`](src/content/site.ts) and [`src/content/pages.ts`](src/content/pages.ts). Each entry in `technology` becomes a card, a panel, a detail page and a menu item.
- **Join Us:** each entry in `workAreas` is an application card. Add real vacancies to `positions` and an Open positions list appears above the cards.
- **Images and video:** see [`public/media/README.md`](public/media/README.md).
- After adding a system, add its URL to [`public/sitemap.xml`](public/sitemap.xml).
- **Domain:** replace `https://kapxha-dynamics.vercel.app` in `src/content/site.ts`, `index.html` and `public/` when the final domain is live.

## Content rules

Copy comes from the company's web deck. **Numeric market and performance claims are deliberately left out** until the company confirms them for publication. Don't commit private material (decks, financials, call notes) to this repository.

## Theming

Light (warm white, the default) and dark are driven by CSS variables in [`src/index.css`](src/index.css). Colour names describe role, not value (`ink` is the page background, `bone` is primary text).

- The visitor's choice is remembered; [`public/theme-init.js`](public/theme-init.js) applies it before first paint.
- Switching opens the new theme as a circle from the toggle (View Transitions), with a colour cross-fade elsewhere, and is instant under reduced motion. The 3D scene and canvas art recolour with it.
- Text and background pairs meet WCAG AA (4.5:1) in both themes; `e2e/theme.mjs` checks this.

## Accessibility and performance

- Honours `prefers-reduced-motion`
- Skip link, landmarks, breadcrumbs, keyboard-operable menus, accordions and hero chapters
- Touch targets of at least 44 px on phones and tablets; labelled form fields with inline validation
- Responsive from 320 px, checked for overflow and clipped text at nine widths
- Per-page code splitting, self-hosted fonts, off-screen animation paused

## Deployment

Live at <https://kapxha-dynamics.vercel.app>. Connected to Vercel: a push to `main` deploys to production, other branches get preview URLs. [`vercel.json`](vercel.json) sets the single-page-app rewrite, redirects for old addresses, caching and security headers (strict Content-Security-Policy, HSTS, frame, referrer and permissions policies). `npm run preview` applies the same headers locally. If you add an external script, font or embed, extend the policy.

CI (`.github/workflows/ci.yml`) type-checks, builds and runs the end-to-end suite.

## Still needed from the company

A vector (SVG or AI) version of the logo · photography and video · sign-off on copy and any figures · final domain · confirmation of the team bios and partner list.

## License

[MIT](LICENSE) © 2026 Kapxha Dynamics Private Limited
