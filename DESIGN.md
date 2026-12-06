# Kapxha Dynamics — design decisions

## Direction

Drawn from the company's own deck: **technical drawing**. Ink line-art on warm white in the light theme, green wireframe on black in the dark theme, with registration crosshairs, dot grids and monospace labels.

## Motion

- One pinned, scroll-driven 3D story on the home page (swarm → mesh → humanoid). The subject sits on a clean backdrop and changes as you scroll, the pattern the team pointed to on skild.ai. No assets or copy were taken from that site.
- Content rises in on scroll with eased transitions; pictures wipe open, page headers move in parallax, and hero lines leave and arrive one after another.
- Page changes use a curtain carrying the logo mark.
- Hover: cursor spotlight on cards, accent sweep on rows, wipe fill on buttons, expanding system panels, an interactive six-layer loop.
- Theme switch: circular reveal from the toggle.
- Everything respects reduced motion.

## Palette

| Token      | Role                   | Light     | Dark      |
| ---------- | ---------------------- | --------- | --------- |
| `ink`      | page background        | `#f5f3ec` | `#070908` |
| `coal`     | alternate section      | `#ebe8df` | `#0d110f` |
| `graphite` | card surface           | `#e0dcd1` | `#161c19` |
| `steel`    | strong rules, wordmark | `#bfbbae` | `#28312c` |
| `ash`      | muted text             | `#55595a` | `#8c958f` |
| `fog`      | secondary text         | `#353a37` | `#bcc3be` |
| `bone`     | primary text           | `#0b0d0c` | `#eeede7` |
| `accent`   | brand green (deck)     | `#0a6b31` | `#45e576` |
| `danger`   | errors, "link cut"     | `#ad1f17` | `#ff7566` |

Warm white is the default, as discussed with the team. The light accent is deeper than the dark one so it stays readable.

## Information architecture

Home, Technology (short overview → ARISMONO and three missions), About Us, Join Us, Contact. Research, Solutions and Newsroom were removed; they remain in Git history (commit `1e106d3`).

## Graphics

The drones and robot are generic, generated forms with studio-style lighting (an earlier flat wireframe version read as childish in review). They are not drawings of Kapxha products. The swarm is shown flying in formation, deliberately without targeting overlays.

---

## Revision 3 — after the second review call

Reference sites visited (screenshots, structure and motion): Nordic Air Defence, Shield AI (Hivemind), Helsing (HX-2, CONTRA, ALTRA), Anduril, Swarm Defense, Neuromorphyx, Foundation, Skild, Physical Intelligence, Palantir. The Brave image search refused automated access and was not used. Nothing was copied from any of them.

| Asked for                                                                | What changed                                                               |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| Recreate the deck's humanoid; casing opens on scroll, drones launch      | Line-drawn figure with an exploding casing, pod lids and nano-drone launch |
| Delta-wing drone theme instead of multirotors; VTOL fixed-wing reference | Generic delta-wing swarm and an X-wing VTOL                                |
| “Many aircraft” → autonomous systems                                     | Headline is now “Many autonomous systems. One mind.”                       |
| Keep the wave                                                            | Unchanged                                                                  |
| Software company, not a drone company                                    | ARISMONO core stack moved to the top; systems framed as built on it        |
| Nordic-style highlights: own IP, technology, pace of development         | “One platform. Many possibilities.” section                                |
| Simpler, more practical operator diagram                                 | Two plain before/after drawings                                            |
| Real videos to replace placeholders                                      | Four footage slots on a dark band                                          |
| Light by default with some dark areas; keep both themes                  | Core and footage bands stay dark on the light theme                        |

Follow-up: the figure gained a fine linework layer and an inner frame, and the swarm became a mixed force of generic delta, jet, foreplane, tailless and cross-wing airframes in linked flights, with many small drones around them.

Follow-up: the company's flight recordings replaced the footage placeholders, and the two problem drawings became animated four-step explainers.
