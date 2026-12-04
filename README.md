# Kapxha Dynamics — Website

Website for **Kapxha Dynamics Private Limited** (Jaipur, India), the company behind **ARISMONO**, a hardware-agnostic cognitive layer for autonomous defence robotics.

## Pages

| Route                  | Purpose                                                                                                      |
| ---------------------- | ------------------------------------------------------------------------------------------------------------ |
| `/`                    | Scroll story, the ARISMONO core, four systems, platform vision, two animated explainers, field footage, uses |
| `/technology`          | Short overview: ARISMONO and the four systems                                                                |
| `/technology/arismono` | The cognitive core: approach, six layers, platforms, systems                                                 |
| `/technology/:id`      | `autonomous-mind`, `portable-interceptor`, `tactical-rover`, `nano-swarm`                                    |
| `/about`               | Company facts, principles, team (names and roles), backing and partnerships                                  |
| `/join-us`             | Apply by area of work (pre-filled email), hiring steps, FAQ; openings when listed                            |
| `/contact`             | Enquiry form (opens the visitor's email app), direct details, FAQ                                            |

Old addresses (`/company`, `/research`, `/solutions`, `/newsroom`) redirect to the closest current page.

## The home hero

Drawn like the company's own technical artwork, and driven by one scroll value:

1. **A mind for the machine** — an armoured humanoid, in ink line-art, assembles over a wave field
2. **Many autonomous systems. One mind.** — its casing opens, small drones pour from the shoulder pods, and a mixed swarm forms up in linked flights over trails, radio pings and ground footprints
3. **One core. Any body.** — the swarm converges into the ARISMONO core, which links a UAV, VTOL UAV, USV, UGV and humanoid

Everything is generated in code with [three.js](https://threejs.org): the figure is flat plates listed in [`src/three/blueprint/mechPlates.ts`](src/three/blueprint/mechPlates.ts) (drawing-board pixels, so the art is easy to adjust), with its fine linework in `mechDetail.ts`, the inner frame in `mechFrame.ts`, callouts in `mechNotes.ts` and shared draughting helpers in `draw.ts`, the platforms and drone variants are in [`src/three/models/`](src/three/models), the flights and their links in `hero/flights.ts`, and [`src/three/hero/`](src/three/hero) animates them. They are generic illustrations, not drawings of company or third-party products; the helmet and core are deliberately original rather than copied from any film character.

- Loaded on demand (about 160 kB gzipped), only on the home page. Shaders and the label font are ready before the first frame, it pauses off-screen and in hidden tabs, and it lowers its resolution if frames run slow.
- Visitors who prefer reduced motion, use data saver, have very weak hardware or lack hardware WebGL get still frames from [`public/hero/`](public/hero) with the same three chapters.
- `?hero=3d` or `?hero=still` forces either mode.
- The still frames, the share image and the system drawings in [`public/systems/`](public/systems) are renders of these models. Re-render them if the drawing style changes.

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

| Script                  | Description                                                              |
| ----------------------- | ------------------------------------------------------------------------ |
| `npm run dev`           | Development server at <http://localhost:5173>                            |
| `npm run build`         | Type-check and create a production build in `dist/`                      |
| `npm run preview`       | Serve the production build locally, with the production security headers |
| `npm run check`         | Type-check, lint and format check (what CI runs before building)         |
| `npm run format`        | Format with Prettier                                                     |
| `npm run test:e2e`      | Build, then run every end-to-end suite in headless Chromium              |
| `npm run test:e2e:fast` | Same without rebuilding. Add a suite name to run only that one           |

Suites: `pages` (every route at three sizes), `hero` (3D story and still fallbacks), `interactions` (menus, forms, panels), `theme` (light and dark, contrast), `layout` (overflow, clipping and tap targets at nine widths; `E2E_CONCURRENCY` sets how many run at once).

First time only: `npx playwright install chromium`. Set `E2E_SHOTS=1` to save screenshots to `e2e/.out/`.

## Project structure

```
src/
├── App.tsx            Routes, code splitting, app-wide providers
├── pages/             One component per route
├── sections/          Page sections
│   └── hero/          Home hero: mode choice, 3D and still versions, scene hook
├── components/        Reusable UI
│   └── header/        Header, desktop and mobile navigation, menu hooks
├── content/           All copy and data (site.ts, pages.ts) and the media manifest (media.ts)
├── three/
│   ├── blueprint/     The humanoid drawing, as flat plates
│   ├── models/        Procedural aircraft, rover and vessel geometry
│   └── hero/          Scene modules: stage, ink, mech, swarm, flights, flock, telemetry, links, platforms
├── scenes/            2D canvas art: placeholders, explainers and system players (stories/), 3D page headers (holo/), footer logo assembly (assembly/)
├── lib/               Pure helpers: theme, motion curve, nav, mailto, contact form rules, logo artwork regions, drag spin
├── hooks/             usePageMeta, useSeenOnce
└── styles/            Theme tokens, typography, effects, transitions, hero (imported in order by index.css)
public/                Icons, brand/ (logo, thumbnail atlas), hero/ and systems/ drawings, media/field/ footage, og.png, robots.txt, sitemap.xml, theme-init.js
e2e/                   lib/harness.mjs, suites/, run.mjs
```

Conventions: one component per file; behaviour that is not markup lives in a hook or in `lib/`; styling is Tailwind utilities, with shared effects in `styles/`. Import `m` (not `motion`) from `motion/react`: the app loads the small animation bundle and `LazyMotion strict` throws otherwise.

## Updating content

- **Copy and data:** [`src/content/site.ts`](src/content/site.ts) and [`src/content/pages.ts`](src/content/pages.ts). Each entry in `technology` becomes a card, a panel, a detail page and a menu item.
- **Join Us:** each entry in `workAreas` is an application card. Add real vacancies to `positions` and an Open positions list appears above the cards.
- **Images and video:** see [`MEDIA.md`](MEDIA.md).
- After adding a system: add its light and dark drawings to `public/systems/`, its focus points to [`src/scenes/stories/systems.ts`](src/scenes/stories/systems.ts) and its URL to [`public/sitemap.xml`](public/sitemap.xml).
- **Domain:** replace `https://kapxha-dynamics.vercel.app` in `src/content/site.ts`, `index.html` and `public/` when the final domain is live.

## Content rules

Copy comes from the company's web deck and review calls. The footage and its captions, the highlight cards and the uses beyond defence on the home page still need the company's sign-off. **Numeric market and performance claims are deliberately left out** until the company confirms them for publication. Don't commit private material (decks, financials, call notes) to this repository.

## Theming

Light (warm white, the default) and dark are driven by CSS variables in [`src/styles/theme.css`](src/styles/theme.css). Colour names describe role, not value (`ink` is the page background, `bone` is primary text).

- The visitor's choice is remembered; [`public/theme-init.js`](public/theme-init.js) applies it before first paint.
- Switching opens the new theme as a circle from the toggle (View Transitions), with a colour cross-fade elsewhere, and is instant under reduced motion. The 3D scene and canvas art recolour with it.
- Text and background pairs meet WCAG AA (4.5:1) in both themes; `e2e/suites/theme.mjs` checks this.

## Security

- **No backend and no stored visitor data.** The contact form and applications open the visitor's own email app; input is URL-encoded. The only thing saved in the browser is the theme choice.
- **Headers** (in [`vercel.json`](vercel.json), mirrored by `npm run preview`): a Content-Security-Policy that allows only this site's own files, with no inline scripts or styles; HSTS; framing denied; `nosniff`; strict referrer and permissions policies.
- Because inline styles are blocked, don't add `style="…"` attributes to `index.html` or inject `<style>` tags. React `style` props are unaffected.
- **CI** runs with a read-only token, pins actions to commit SHAs, does not keep Git credentials and fails on high-severity `npm audit` findings.
- Never commit anything from `docs/` (private client material) or `.env*` files; both are ignored by Git and Vercel.

## Accessibility and performance

- Honours `prefers-reduced-motion`
- Skip link, landmarks, breadcrumbs, keyboard-operable menus, accordions and hero chapters
- Touch targets of at least 44 px on phones and tablets; labelled form fields with inline validation
- Responsive from 320 px, checked for overflow and clipped text at nine widths
- Per-page code splitting, the small animation bundle, self-hosted fonts, and animation loops that stop off-screen

## Deployment

Live at <https://kapxha-dynamics.vercel.app>. Connected to Vercel: a push to `main` deploys to production, other branches get preview URLs. [`vercel.json`](vercel.json) sets the single-page-app rewrite, redirects for old addresses, caching and security headers (strict Content-Security-Policy, HSTS, frame, referrer and permissions policies). `npm run preview` applies the same headers locally. If you add an external script, font or embed, extend the policy.

CI (`.github/workflows/ci.yml`) audits dependencies, type-checks, lints, checks formatting, builds and runs the end-to-end suites.

## Still needed from the company

A vector (SVG or AI) version of the logo · photography, simulation footage and higher-quality originals of the flight clips · sign-off on copy and any figures · final domain · confirmation of the team bios and partner list.

## License

[MIT](LICENSE) © 2026 Kapxha Dynamics Private Limited
