import { useEffect, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

const wipe = [0.76, 0, 0.24, 1] as const;
let arrived = false; // the very first page load is not a transition

/** A curtain rises over the old page and lifts away to show the new one. */
export function PageTransition({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const [first] = useState(() => !arrived);
  useEffect(() => {
    arrived = true;
  }, []);

  return (
    <>
      <motion.main
        id="main"
        initial={{ opacity: first ? 1 : 0 }}
        animate={{ opacity: 1, transition: { duration: 0.4, delay: first ? 0 : 0.1 } }}
        exit={{ opacity: 0.999, transition: { duration: reduce ? 0.15 : 0.5 } }}
      >
        {children}
      </motion.main>
      {!reduce && (
        <motion.div
          aria-hidden="true"
          className="curtain"
          initial={{ y: first ? "-102%" : "0%" }}
          animate={{ y: "-102%", transition: { duration: 0.75, delay: 0.08, ease: wipe } }}
          exit={{ y: ["102%", "0%"], transition: { duration: 0.5, ease: wipe } }}
        >
          <img src="/brand/mark.png" alt="" width={644} height={212} className="brand h-auto w-40 md:w-56" />
        </motion.div>
      )}
    </>
  );
}
