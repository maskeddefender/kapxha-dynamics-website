# Nitimaan — Website

Website for **Nitimaan**, an Indian drone and autonomous systems company. A dark, cinematic, engineering-led site built with React, TypeScript and Tailwind CSS.

> **Status:** first complete build. Imagery, video, logo, contact details and several copy blocks are **placeholders** pending final assets from Nitimaan (see [Placeholders](#placeholders)).

## Pages

| Route       | Purpose                                                                                      |
| ----------- | -------------------------------------------------------------------------------------------- |
| `/`         | Full-screen video hero, about, technology, engineering & research, applications, careers CTA |
| `/research` | Research hero, research areas, and a flexible research-stories grid                          |
| `/join-us`  | Mission & culture, why join, areas of work, open positions, hiring process                   |

## Tech stack

- [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org)
- [Vite](https://vite.dev)
- [Tailwind CSS v4](https://tailwindcss.com)
- [Motion](https://motion.dev) for animation
- [React Router](https://reactrouter.com)
- [Geist](https://vercel.com/font) and Geist Mono (via Fontsource)

## Getting started

Requires Node.js 20.19+ or 22.12+.

```bash
git clone https://github.com/maskeddefender/nitimaan-website.git
cd nitimaan-website
npm install
npm run dev
```

The dev server runs at <http://localhost:5173>.

| Script              | Description                          |
| ------------------- | ------------------------------------ |
| `npm run dev`       | Start the development server         |
| `npm run build`     | Type-check and create a production build in `dist/` |
| `npm run preview`   | Serve the production build locally   |
| `npm run typecheck` | Run the TypeScript compiler only     |

## Project structure

```
src/
├── components/   Header, Footer, Logo, Media, Reveal, Button, PlaceholderScene…
├── sections/     Page sections (Hero, About, Technology, Engineering, Applications, CtaBand)
├── pages/        Home, Research, JoinUs, NotFound
├── content/
│   ├── site.ts   All editable copy, navigation, research areas, stories, positions
│   └── media.ts  Media manifest — every image and video is referenced here
├── hooks/        usePageMeta (per-page title and description)
└── index.css     Design tokens (colours, fonts) and shared typography classes
public/media/     Drop final images and videos here
```

## Updating content

**Copy and data** — edit [`src/content/site.ts`](src/content/site.ts):

- `site` — name, tagline, description, contact details, social links
- `technology`, `applications`, `researchAreas` — section content
- `stories` — add research articles (newest first); remove `placeholder: true` for real entries
- `positions` — open roles; while empty, the page shows a general-application card instead
- `whyJoin`, `workAreas`, `process` — careers page content

**Media** — put files in `public/media/<folder>/` and set the path in [`src/content/media.ts`](src/content/media.ts). While a slot is `null`, a generated placeholder scene is shown. Videos fall back to the poster image, then to the placeholder, if they fail to load. See [`public/media/README.md`](public/media/README.md) for suggested specs.

**Design tokens** — colours and fonts are defined in the `@theme` block of [`src/index.css`](src/index.css). The palette is near-black and graphite with off-white text and a single industrial-orange accent.

## Design notes

The chosen direction is *Cinematic Aerospace* with *Engineering Minimalism* detailing: video-led full-bleed heroes, thin dividers, monospace technical labels and asymmetric editorial grids. See [`DESIGN.md`](DESIGN.md).

## Accessibility and performance

- Honours `prefers-reduced-motion` (no autoplay video, no transforms)
- Skip link, semantic landmarks, keyboard-operable navigation and menu (Esc closes)
- Touch targets of at least 44 px on mobile
- Responsive from 320 px upwards, verified with no horizontal overflow
- Per-page titles and meta descriptions; lazy-loaded images; off-screen placeholder scenes pause rendering

## Deployment

The build output in `dist/` is a static single-page app and can be hosted anywhere. The repo includes a `vercel.json` that rewrites all routes to `index.html` (so deep links like `/research` work) and sets long-lived caching for built assets. On other hosts, configure the equivalent rewrite.

## Placeholders

Nothing in this repository should be treated as confirmed company fact until reviewed. In particular:

- Contact emails use the reserved `.example` domain (`src/content/site.ts`)
- The logo is a stand-in wordmark (`src/components/Logo.tsx`)
- Research areas, application domains and research stories are editable placeholders
- No team members, clients, partners, certifications, statistics or technical specifications are included

## License

[MIT](LICENSE) © 2026 Nitimaan
