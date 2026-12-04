import { useEffect, useState } from "react";

/** True once the page has scrolled past `threshold` pixels. Re-checks when `key` changes. */
export function useScrolled(threshold: number, key: string) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > threshold);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [threshold, key]);
  return scrolled;
}
