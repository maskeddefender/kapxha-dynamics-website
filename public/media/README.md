# Media assets

Drop final images and videos into the matching folder, then reference them in
[`src/content/media.ts`](../../src/content/media.ts). Until a slot is set, the
site renders a generated placeholder scene.

| Folder         | Used for                                   |
| -------------- | ------------------------------------------ |
| `hero/`        | Homepage hero loop (MP4 + WebM)            |
| `posters/`     | Poster / fallback frames for videos        |
| `technology/`  | Technology panels, about and engineering   |
| `applications/`| Real-world application imagery             |
| `research/`    | Research hero and story imagery            |
| `careers/`     | Join Us hero and culture imagery           |

## Suggested specs

- **Hero video:** H.264 MP4 + WebM, 1920×1080, 8–20 s seamless loop, under 6 MB, no audio track
- **Posters / images:** JPG or WebP, 1920–2400 px wide, under 400 KB
- Use descriptive, lowercase, hyphenated filenames (e.g. `nitimaan-hero-loop.mp4`)
