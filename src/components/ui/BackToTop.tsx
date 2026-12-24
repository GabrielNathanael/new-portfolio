"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

/** M3 small FAB that scrolls the page back to the top, springing in and out. */
export function BackToTop() {
  const [visible, setVisible] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.button
          key="back-to-top"
          type="button"
          initial={reduce ? false : { scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={reduce ? undefined : { scale: 0.6, opacity: 0 }}
          transition={{ type: "spring", stiffness: 420, damping: 30 }}
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
            })
          }
          className="md-fab md-fab--small md-fab--surface fixed bottom-[calc(96px+env(safe-area-inset-bottom,0px))] right-[calc(16px+env(safe-area-inset-right,0px))] z-40 min-[900px]:bottom-[calc(16px+env(safe-area-inset-bottom,0px))]"
          aria-label="Back to top"
          title="Back to top"
        >
          <MaterialIcon name="arrow_upward" size={22} />
        </motion.button>
      ) : null}
    </AnimatePresence>
  );
}
