# Nitimaan — Website

Website for **Nitimaan**, an Indian drone and autonomous systems company. A cinematic, engineering-led site with light and dark themes, built with React, TypeScript and Tailwind CSS.

> **Status:** complete build, deployed. Imagery, video, logo, contact details and several copy blocks are **placeholders** pending final assets from Nitimaan (see [Placeholders](#placeholders)).

## Pages

| Route                | Purpose                                                                                         |
| -------------------- | ----------------------------------------------------------------------------------------------- |
| `/`                  | Video hero, about, technology, aircraft schematic, engineering, solutions, process, teasers     |
| `/technology`        | Overview, interactive aircraft schematic, system stack, the five disciplines                    |
| `/technology/:id`    | One page per discipline: overview, capabilities, place in the stack, related research, uses     |
| `/solutions`         | Where the technology applies, how a mission works                                               |
| `/solutions/:id`     | One page per solution: challenge, approach, outcomes, workflow, technology behind it            |
| `/research`          | Research hero, approach, method, areas, stories, publications                                   |
| `/research/:slug`    | Research article template                                                                       |
| `/company`           | Mission, principles, how we build, leadership, where to find us, press kit                      |
| `/newsroom`          | Filterable news and press list, press-kit request                                               |
| `/join-us`           | Mission & culture, why join, areas of work, openings, hiring process, FAQ                       |
| `/contact`           | Enquiry form (opens the visitor's email app), direct addresses, FAQ                             |

Navigation uses mega-menus on desktop and an accordion menu on mobile and tablet. Detail pages share templates, so adding a discipline or solution is a data change, not a code change.

## Tech stack

- [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org)
- [Vite](https://vite.dev), with route-level code splitting
- [Tailwind CSS v4](https://tailwindcss.com)
- [Motion](https://motion.dev) for animation
- [React Router](https://reactrouter.com)
- [Geist](https://vercel.com/font) and Geist Mono (via Fontsource, self-hosted)
- [Playwright](https://playwright.dev) for end-to-end and layout tests

## Getting started

Requires Node.js 20.19+ or 22.12+.

```bash
git clone https://github.com/maskeddefender/nitimaan-website.git
cd nitimaan-website
npm install
npm run dev
```

The dev server runs at <http://localhost:5173>.

| Script                  | Description                                                              |
| ----------------------- | ------------------------------------------------------------------------ |
| `npm run dev`           | Start the development server                                             |
| `npm run build`         | Type-check and create a production build in `dist/`                      |
| `npm run preview`       | Serve the production build locally (with the production security headers) |
| `npm run typecheck`     | Run the TypeScript compiler only                                         |
| `npm run test:e2e`      | Build, then run routes, theme and layout tests in headless Chromium      |
| `npm run test:e2e:fast` | Same, without rebuilding                                                 |

First time only: `npx playwright install chromium`. Set `E2E_SHOTS=1` to save screenshots to `e2e/.out/`.

## Project structure

```
src/
├── components/   Header (mega-menu), Footer, ThemeToggle, PageHero, Schematic, StackDiagram,
│                 SceneCard, Steps, Faq, Marquee, Media, Reveal, PlaceholderScene, ErrorBoundary…
├── sections/     Home-page sections
├── pages/        One file per route (hub + detail templates)
├── content/
│   ├── site.ts   Copy, technology, solutions, research, careers, navigation (derived)
│   ├── pages.ts  Company principles, news, people, publications, FAQs, enquiry types
│   └── media.ts  Media manifest — every image and video is referenced here
├── lib/          theme.ts (theme state + transition), text.ts
├── hooks/        usePageMeta (title, description, canonical, Open Graph)
└── index.css     Theme tokens (dark + light), typography classes, utilities
public/           favicon, og.png, robots.txt, sitemap.xml, theme-init.js, media/
e2e/              Playwright suites (routes, theme, layout) and a runner
```

## Updating content

**Copy and data** — [`src/content/site.ts`](src/content/site.ts) and [`src/content/pages.ts`](src/content/pages.ts):

- `site` — name, tagline, description, contact addresses, social links
- `technology`, `solutions` — each entry becomes a hub card, a detail page and a navigation item automatically
- `researchAreas`, `stories` — research content; add a `body` array to a story to write the article
- `newsItems`, `people`, `publications` — newsroom, leadership and papers; empty lists render a tidy placeholder state
- `positions` — open roles; while empty, Join Us shows a general-application card
- `principles`, `buildProcess`, `researchMethod`, FAQs — supporting content

After adding a technology or solution, add its URL to [`public/sitemap.xml`](public/sitemap.xml).

**Media** — put files in `public/media/<folder>/` and set the path in [`src/content/media.ts`](src/content/media.ts). While a slot is `null`, a generated placeholder scene is shown. Videos fall back to the poster image, then to the placeholder, if they fail to load. See [`public/media/README.md`](public/media/README.md) for suggested specs.

**Domain** — the canonical URL, Open Graph tags, `robots.txt` and `sitemap.xml` use `https://nitimaan-website.vercel.app`. Search for that string and replace it when the final domain is live (`index.html`, `src/hooks/usePageMeta.ts`, `public/`).

## Theming

Light and dark themes are driven by CSS variables in [`src/index.css`](src/index.css). The colour names describe role, not value (`ink` is the page background, `bone` is primary text), so flipping `data-theme` on `<html>` recolours everything.

- The first visit follows the operating-system setting; the toggle in the header overrides it and is remembered.
- [`public/theme-init.js`](public/theme-init.js) applies the theme before first paint, so there is no flash.
- Switching crossfades through the View Transitions API, with a CSS fallback, and is instant under `prefers-reduced-motion`.
- Cinematic sections (hero, image panels, closing bands) carry `data-theme="dark"` so text stays legible over real photography in both themes.
- Every text and background pair meets WCAG AA (4.5:1) in both themes; this is checked by `e2e/theme.mjs`. The light-theme accent is deliberately deeper than the dark one for that reason.

## Design notes

The chosen direction is *Cinematic Aerospace* with *Engineering Minimalism* detailing: video-led full-bleed heroes, thin dividers, monospace technical labels, blueprint details and asymmetric editorial grids. See [`DESIGN.md`](DESIGN.md).

## Accessibility and performance

- Honours `prefers-reduced-motion` (no autoplay video, no transforms, no theme crossfade)
- Skip link, semantic landmarks, breadcrumbs, keyboard-operable menus and accordions (Esc closes)
- Touch targets of at least 44 px on mobile and tablet; form fields are labelled with inline validation
- Responsive from 320 px upwards, verified for horizontal overflow and clipped text at nine widths
- Each page is its own code-split chunk, warmed when the browser is idle
- Self-hosted fonts, lazy-loaded media, off-screen placeholder scenes pause rendering

## Deployment

The repo is connected to Vercel: a push to `main` deploys to production and other branches get preview URLs. [`vercel.json`](vercel.json) provides:

- a rewrite of all routes to `index.html`, so deep links like `/research` work
- long-lived caching for hashed assets
- security headers: a strict Content-Security-Policy, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy` and HSTS

`npm run preview` applies the same headers locally. On another host, configure the equivalent rewrite and headers. If you add an external script, font or embed, extend the Content-Security-Policy in `vercel.json` to allow it.

Continuous integration (`.github/workflows/ci.yml`) type-checks and builds on every push and pull request, then runs the end-to-end suite.

## Placeholders

Nothing in this repository should be treated as confirmed company fact until reviewed. In particular:

- Contact emails use the reserved `.example` domain (`src/content/site.ts`)
- The logo is a stand-in wordmark (`src/components/Logo.tsx`)
- Research areas, solutions (Logistics and Defence are flagged “Focus area TBC”), stories and news items are editable placeholders
- Leadership, publications and press coverage are empty until real entries are added
- The aircraft schematic is a generic illustration, not a Nitimaan product drawing
- No team members, clients, partners, certifications, statistics or technical specifications are included

Search engines can index the site as it stands. If you want to hold off until the real content is in, add `Disallow: /` to `public/robots.txt`.

## License

[MIT](LICENSE) © 2026 Nitimaan
