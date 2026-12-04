import { useTheme } from "../../lib/theme";

/** One pre-rendered frame per chapter, in public/hero/. */
export type StillShot = "blueprint" | "swarm" | "platforms";

/** Pre-rendered frame of the 3D scene: poster while loading, and the fallback. */
export function Still({ shot, className = "" }: { shot: StillShot; className?: string }) {
  const theme = useTheme();
  return (
    <picture aria-hidden="true">
      <source media="(max-aspect-ratio: 21/20)" srcSet={`/hero/${theme}-${shot}-tall.jpg`} />
      <img
        src={`/hero/${theme}-${shot}-wide.jpg`}
        alt=""
        decoding="async"
        className={`absolute inset-0 h-full w-full object-cover ${className}`}
      />
    </picture>
  );
}
