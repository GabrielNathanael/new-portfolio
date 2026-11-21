"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { motion, AnimatePresence } from "framer-motion";
import { usePrefersReducedMotion } from "@/components/motion/usePrefersReducedMotion";

function ThemeIcon({ dark }: { dark: boolean }) {
  return dark ? (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77" />
    </svg>
  ) : (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1 1 11.21 3c.2 0 .4 0 .6.02A7 7 0 0 0 21 12.2c0 .2 0 .4 0 .59Z" />
    </svg>
  );
}

/**
 * A single, quiet utility control for switching theme.
 * This is intentionally NOT navigation — no links, no menu, no route list.
 */
export function ThemeUtility() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const reduceMotion = usePrefersReducedMotion() ?? false;
  const [mounted, setMounted] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setMounted(true), []);

  const toggleTheme = useCallback(async () => {
    const next = (resolvedTheme || theme) === "dark" ? "light" : "dark";
    const origin = btnRef.current;
    // No radial reveal or animated icon when the visitor prefers less motion.
    if (reduceMotion || !document.startViewTransition || !origin) {
      setTheme(next);
      return;
    }
    const { top, left, width, height } = origin.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );
    const transition = document.startViewTransition(() => setTheme(next));
    await transition.ready;
    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${maxRadius}px at ${x}px ${y}px)`,
        ],
      },
      {
        duration: 500,
        easing: "ease-in-out",
        pseudoElement: "::view-transition-new(root)",
      }
    );
  }, [resolvedTheme, theme, setTheme, reduceMotion]);

  const isDark = (resolvedTheme || theme) === "dark";

  return (
    <div className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] right-[calc(var(--gutter)+env(safe-area-inset-right,0px))] z-40 md:bottom-6">
      <button
        ref={btnRef}
        type="button"
        onClick={toggleTheme}
        aria-label="Toggle theme"
        title="Toggle theme"
        className="inline-flex h-11 w-11 min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-full border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-raised)_72%,transparent)] text-[var(--foreground-muted)] backdrop-blur-md hover:text-[var(--foreground)] hover:border-[var(--border-strong)] transition-colors duration-200"
      >
        {mounted ? (
          reduceMotion ? (
            <ThemeIcon dark={isDark} />
          ) : (
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={isDark ? "sun" : "moon"}
                initial={{ y: 4, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -4, opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="inline-flex"
              >
                <ThemeIcon dark={isDark} />
              </motion.span>
            </AnimatePresence>
          )
        ) : (
          <ThemeIcon dark={false} />
        )}
      </button>
    </div>
  );
}
