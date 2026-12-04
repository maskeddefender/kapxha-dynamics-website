import { useEffect, useState, type RefObject } from "react";

/** True from the first time `ref` is at least `threshold` visible, and from then on. */
export function useSeenOnce(ref: RefObject<Element | null>, threshold = 0.5) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const watch = new IntersectionObserver(([entry]) => entry.isIntersecting && setSeen(true), { threshold });
    watch.observe(el);
    return () => watch.disconnect();
  }, [ref, seen, threshold]);
  return seen;
}
