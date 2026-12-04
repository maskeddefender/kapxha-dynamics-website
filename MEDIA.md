# Media assets

Put final images and videos in a folder under `public/media/`, then reference them in
[`src/content/media.ts`](src/content/media.ts). Until a slot is set, the
site renders a generated placeholder scene that follows the light or dark theme.

| Slot in `media.ts` | Suggested folder | Used for                                       |
| ------------------ | ---------------- | ---------------------------------------------- |
| `technologyHome`   | `technology/`    | Technology page hero                           |
| `about.hero`       | `about/`         | About Us hero                                  |
| `contact.hero`     | `contact/`       | Contact hero                                   |
| `field`            | `field/`         | Footage band background and the clips under it |
| `careers.*`        | `careers/`       | Join Us hero and the closing banner            |

The system pages and ARISMONO need no media: their headers are drawn in code ([`src/scenes/holo`](src/scenes/holo)), and the drawings in `public/systems/` feed their cards and "How it works" players.

`media.field` holds silent H.264 loops, each with a JPG first frame. The current clips are cleaned, upscaled copies of the company’s own recordings; the originals are private and stay out of the repository. Video loads only when it nears the screen, can be paused, and starts paused for reduced motion or data saver.

The home hero is generated in code (`src/three/hero/heroScene.ts`); its still frames live in `public/hero/`.

## Suggested specs

- **Video:** H.264 MP4 + WebM, 1920×1080, 8–20 s seamless loop, under 6 MB, no audio track
- **Images:** JPG or WebP, 1920–2400 px wide, under 400 KB
- Use descriptive, lowercase, hyphenated filenames (e.g. `tactical-rover-field.jpg`)
- Text sits over these images, so check legibility in both themes

## System animations

Each system page has a "How it works" player with four steps. Until an animation is supplied it shows a neutral placeholder whose steps are the system's capabilities. To add one, write a `Story` (a canvas painter with a duration and four labelled steps; `src/scenes/stories/kit.ts` has the drawing tools and `link.ts` is a full example) and register it in `src/scenes/stories/systems.ts` under the system's id. The player already handles theme colours, pausing, reduced motion and the step buttons.
