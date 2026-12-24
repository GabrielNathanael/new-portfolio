"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTheme } from "next-themes";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { usePrefersReducedMotion } from "@/components/motion/usePrefersReducedMotion";

/**
 * M3 icon button for switching color schemes. Uses the View Transitions API
 * for the Material radial reveal that grows from the button itself; falls back
 * to an instant switch when unsupported or when motion is reduced.
 */
export function ThemeUtility() {
  const { setTheme, resolvedTheme } = useTheme();
  const reduceMotion = usePrefersReducedMotion() ?? false;
  const [mounted, setMounted] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setMounted(true), []);

  const isDark = resolvedTheme === "dark";

  const toggleTheme = useCallback(async () => {
    const next = isDark ? "light" : "dark";
    const origin = buttonRef.current;
    if (reduceMotion || !origin || typeof document.startViewTransition !== "function") {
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
        easing: "cubic-bezier(0.2, 0, 0, 1)",
        pseudoElement: "::view-transition-new(root)",
      }
    );
  }, [isDark, reduceMotion, setTheme]);

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={toggleTheme}
      aria-label={mounted ? `Switch to ${isDark ? "light" : "dark"} theme` : "Toggle theme"}
      title="Toggle theme"
      className="md-icon-button"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={mounted && isDark ? "sun" : "moon"}
          initial={reduceMotion ? false : { rotate: -90, scale: 0.5, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          exit={reduceMotion ? undefined : { rotate: 90, scale: 0.5, opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
          className="inline-flex"
        >
          <MaterialIcon name={mounted && isDark ? "light_mode" : "dark_mode"} size={22} />
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
