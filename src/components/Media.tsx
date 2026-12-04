import { useState } from "react";
import type { MediaSlot } from "../content/media";
import { LoopVideo } from "./LoopVideo";
import { PlaceholderScene } from "./PlaceholderScene";
import { useTheme } from "../lib/theme";

/**
 * Renders (in order): looping muted video → image → generated placeholder scene.
 * A video keeps showing its poster if it cannot play; a failed image falls back to the scene.
 */
export function Media({
  slot,
  eager = false,
  className = "",
}: {
  slot: MediaSlot;
  eager?: boolean;
  className?: string;
}) {
  const dark = useTheme() === "dark";
  const [imageFailed, setImageFailed] = useState(false);

  const hasVideo = !!(slot.video?.mp4 || slot.video?.webm);
  const image = (dark && slot.imageDark) || slot.image;
  const hasImage = !!image && !imageFailed;

  return (
    <div
      className={`relative h-full w-full overflow-hidden bg-ink ${className}`}
      // a video names itself, so its pause button stays reachable
      {...(hasVideo ? {} : { role: "img", "aria-label": slot.alt })}
    >
      {hasVideo ? (
        <LoopVideo
          label={slot.alt}
          src={(slot.video!.mp4 ?? slot.video!.webm)!}
          poster={image ?? undefined}
          control="right-4 top-24 md:right-6"
        />
      ) : hasImage ? (
        <img
          src={image!}
          alt=""
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <div className="absolute inset-0">
          <PlaceholderScene kind={slot.scene} />
          {import.meta.env.DEV && (
            <span className="eyebrow absolute bottom-3 right-4 text-[0.6rem] opacity-60">Placeholder media</span>
          )}
        </div>
      )}
    </div>
  );
}
