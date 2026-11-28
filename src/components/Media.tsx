import { useState } from "react";
import { useReducedMotion } from "motion/react";
import type { MediaSlot } from "../content/media";
import { PlaceholderScene } from "./PlaceholderScene";

type Slot = Omit<MediaSlot, "video"> & { video?: MediaSlot["video"] };

/**
 * Renders (in order): looping muted video → image → generated placeholder scene.
 * Falls back automatically if a file fails to load.
 */
export function Media({
  slot,
  eager = false,
  className = "",
}: {
  slot: Slot;
  eager?: boolean;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [videoFailed, setVideoFailed] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const hasVideo = !!(slot.video?.mp4 || slot.video?.webm) && !videoFailed;
  const hasImage = !!slot.image && !imageFailed;

  return (
    <div className={`relative h-full w-full overflow-hidden bg-ink ${className}`} role="img" aria-label={slot.alt}>
      {hasVideo ? (
        <video
          className="absolute inset-0 h-full w-full object-cover"
          autoPlay={!reduce}
          muted
          loop
          playsInline
          preload={eager ? "auto" : "metadata"}
          poster={slot.image ?? undefined}
          onError={() => setVideoFailed(true)}
          aria-hidden="true"
        >
          {slot.video?.webm && <source src={slot.video.webm} type="video/webm" />}
          {slot.video?.mp4 && <source src={slot.video.mp4} type="video/mp4" onError={() => setVideoFailed(true)} />}
        </video>
      ) : hasImage ? (
        <img
          src={slot.image!}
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
