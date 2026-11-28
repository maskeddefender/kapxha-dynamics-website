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

---

## Revision 2 — site architecture and themes

### Reference research

Applied Intuition, Auterion, Skild AI and Scout AI were reviewed for structure (their text was read; colour, type and motion were inferred from markup, not observed). Helsing, Physical Intelligence and Anduril could not be read (rate-limited or client-rendered), so nothing here is derived from them. No copy, product names or imagery were taken from any of the sites.

Patterns adopted, expressed in Nitimaan's own language and visual system:

- **A shallow, clear IA** with a mega-menu for the two content-rich areas (Technology, Solutions) and a persistent contact action.
- **One repeatable template per page family** (hub → detail), so every discipline and solution page has the same grammar: hero, overview, capabilities or outcomes, workflow, related items, previous/next, call to action.
- **Proof before claims.** Because no real proof exists yet, the site shows *method* (process steps, principles, research method) rather than invented numbers, and renders honest empty states for leadership, publications and press.
- **A newsroom with category filters** and a press-kit request, and a careers page with a hiring process and FAQ.
- **A visual explainer** (the aircraft schematic and system stack) in place of stock imagery, since real media is not yet available.

### Information architecture

```
Home
Technology            → 5 discipline pages (uas, flight, control, software, engineering)
Solutions             → 6 solution pages (inspection, agriculture, mapping, response, logistics, defence)
Research              → article template
Company
Newsroom
Join Us
Contact
```

Navigation is derived from `technology` and `solutions` in `src/content/site.ts`, so menus cannot drift from the pages.

### Themes

Two palettes share one set of role-named tokens. Dark is the brand default; light is a warm paper tone with ink-black text, like a technical drawing sheet.

| Token      | Role                 | Dark      | Light     |
| ---------- | -------------------- | --------- | --------- |
| `ink`      | page background      | `#0a0b0c` | `#f4f3ee` |
| `coal`     | alternate section    | `#101214` | `#eceae3` |
| `graphite` | hover / card surface | `#1a1d20` | `#e1ded6` |
| `steel`    | strong rules, wordmark | `#2a2e33` | `#c4c1b7` |
| `ash`      | muted text           | `#8b9097` | `#5b6168` |
| `fog`      | secondary text       | `#b9bcc0` | `#383e44` |
| `bone`     | primary text         | `#ecebe6` | `#0c0e10` |
| `accent`   | the one accent       | `#e8541a` | `#ad3609` |

Decisions:

- The light accent is darker than the dark one because `#e8541a` on paper is only about 3.4:1; `#ad3609` clears 4.5:1 on every surface.
- Hero sections, image panels and the closing call-to-action keep the dark palette in both themes (`data-theme="dark"` on the element). Text over photography needs a predictable background, and a dark cinematic opening works in either theme.
- The header borrows the dark palette while it is transparent over a hero, then switches to the active theme once it turns solid.
- Generated placeholder scenes read the palette from CSS variables, so they redraw in either theme; real media is unaffected.
- The switch crossfades through the View Transitions API (CSS fallback elsewhere) and is instant under reduced motion.
