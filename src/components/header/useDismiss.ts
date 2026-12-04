import { useEffect, useRef } from "react";

type Options = {
  /** stop the page scrolling behind a full-screen menu */
  lockScroll: boolean;
  onEscape: () => void;
  /** a press anywhere outside the <header> */
  onOutsidePress: () => void;
};

export function useDismiss({ lockScroll, onEscape, onOutsidePress }: Options) {
  // keep the latest callbacks without re-subscribing on every render
  const handlers = useRef({ onEscape, onOutsidePress });
  useEffect(() => {
    handlers.current = { onEscape, onOutsidePress };
  });

  useEffect(() => {
    document.body.style.overflow = lockScroll ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [lockScroll]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handlers.current.onEscape();
    };
    const onPress = (e: PointerEvent) => {
      if (!(e.target as Element).closest("header")) handlers.current.onOutsidePress();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPress);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPress);
    };
  }, []);
}
