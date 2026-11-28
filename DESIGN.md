# Nitimaan — design direction

## Directions considered
1. **Cinematic Aerospace** — dark, immersive, video-led, premium.
2. **Engineering Minimalism** — clean, editorial, technical, research-focused.
3. **Modern Autonomous Systems** — balance of cinematic imagery, software intelligence and hardware engineering.

## Chosen: Cinematic Aerospace, with Engineering Minimalism detailing
- Homepage and careers hero are full-bleed, video-led, near-black.
- Inside sections: thin dividers, mono technical labels ("Fig. 01"), asymmetric 12-col grids, large whitespace — the engineering-publication feel.
- One accent (industrial orange `#e8541a`), used only for markers, active states and hover.
- Type: Geist (display + body, tight tracking) and Geist Mono (labels).
- Motion: line-mask headline reveals, scroll fades, hover-expanding panels, route fade. All honour `prefers-reduced-motion`.

## Editing content / media
- Copy: `src/content/site.ts` (placeholders flagged `placeholder: true`)
- Images/videos: `src/content/media.ts` → drop files in `public/media/<folder>/`
- Palette/type tokens: `src/index.css` (`@theme`)
