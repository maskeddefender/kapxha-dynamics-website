# Media assets

Drop final images and videos into a folder here, then reference them in
[`src/content/media.ts`](../../src/content/media.ts). Until a slot is set, the
site renders a generated placeholder scene that follows the light or dark theme.

| Slot in `media.ts` | Suggested folder | Used for                                  |
| ------------------ | ---------------- | ----------------------------------------- |
| `technology.*`     | `technology/`    | Technology hero, system panels and pages  |
| `about.hero`       | `about/`         | About Us hero                             |
| `contact.hero`     | `contact/`       | Contact hero                              |
| `careers.*`        | `careers/`       | Join Us hero and the closing banner       |

The home hero is generated in code (`src/three/heroScene.ts`); its still frames live in `public/hero/`.

## Suggested specs

- **Video:** H.264 MP4 + WebM, 1920×1080, 8–20 s seamless loop, under 6 MB, no audio track
- **Images:** JPG or WebP, 1920–2400 px wide, under 400 KB
- Use descriptive, lowercase, hyphenated filenames (e.g. `tactical-rover-field.jpg`)
- Text sits over these images, so check legibility in both themes
