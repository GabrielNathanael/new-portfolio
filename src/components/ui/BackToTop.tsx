/**
 * Back to top floating button
 * File: src/components/ui/BackToTop.tsx
 * Appears after scrolling 300px. Sits directly above the fixed theme chip
 * (bottom-right, safe-area aware) so the two never overlap.
 */
"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePrefersReducedMotion } from "@/components/motion/usePrefersReducedMotion";

export function BackToTop() {
  const [visible, setVisible] = useState(false);
  const reduceMotion = usePrefersReducedMotion() ?? false;

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 300);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={scrollToTop}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          whileHover={{ y: -2 }}
          aria-label="Back to top"
          title="Back to top"
          className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] right-[calc(var(--gutter)+env(safe-area-inset-right,0px))] z-40 inline-flex h-11 w-11 min-h-11 min-w-11 touch-manipulation items-center justify-center border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-raised)_78%,transparent)] text-[var(--foreground-muted)] backdrop-blur-md hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors duration-200"
          style={{ borderRadius: "var(--radius-sm)" }}
        >
          <svg width="14" height="14" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path d="M6 10V2M2 6l4-4 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
