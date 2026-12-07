"use client";

import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/components/motion/usePrefersReducedMotion";

interface PageTransitionProps {
  children: React.ReactNode;
}

const COVER_S = 0.32;
const REVEAL_S = 0.42;
const EASE = [0.4, 0, 0.2, 1] as const;

/* Opacity-only content change. No transform on this wrapper: a transformed
   ancestor would turn every `position: fixed` layer inside a page (atmosphere
   canvases, pinned frames) into an absolutely-positioned child. */
const contentVariants = {
  initial: { opacity: 0 },
  enter: { opacity: 1, transition: { duration: 0.3, ease: "easeOut" } },
  exit: { opacity: 0, transition: { duration: 0.2, ease: "easeIn" } },
};

export function PageTransition({ children }: PageTransitionProps) {
  const pathname = usePathname();
  const router = useRouter();
  const reduceMotion = usePrefersReducedMotion();
  const controls = useAnimationControls();

  const [revealing, setRevealing] = useState(false);
  const pending = useRef(false);
  const navigating = useRef(false);
  const safety = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* Reveal only AFTER the new route has committed (i.e. after scroll reset).
     Push navigations also enforce an instant top reset here, before the
     overlay lifts: on touch devices native momentum/reported scroll can
     otherwise carry the old page's offset into the new page, landing the
     reader mid-page (hero already scrolled past) instead of at its top.
     Scoped to link pushes via `resetTopOnReveal` — back/forward scroll
     restoration (no push) is left alone, as are hash targets. */
  const resetTopOnReveal = useRef(false);
  const reveal = useCallback(() => {
    if (!pending.current) return;
    pending.current = false;
    if (resetTopOnReveal.current) {
      resetTopOnReveal.current = false;
      window.scrollTo(0, 0);
    }
    if (safety.current) clearTimeout(safety.current);
    setRevealing(true);
    controls
      .start({ scaleY: 0, opacity: 0, transition: { duration: REVEAL_S, ease: EASE } })
      .then(() => setRevealing(false));
  }, [controls]);

  /* Push navigations reveal via AnimatePresence `onExitComplete` below —
     i.e. only once the old page has fully exited and the new page has
     mounted — so the overlay never lifts onto a blank frame between
     routes (the "empty page after vermilion" gap, worst on mobile).
     The safety timeout in navigate() remains the fallback. */
  useEffect(() => {
    if (!pending.current) reveal();
  }, [pathname, reveal]);

  /* Cover first, THEN push. The old page (and its scroll position) stays put
     until the overlay is fully opaque, so the jump to top is never visible. */
  const navigate = useCallback(
    (href: string) => {
      if (reduceMotion) {
        router.push(href);
        return;
      }
      if (navigating.current) return;
      navigating.current = true;
      setRevealing(false);
      controls
        .start({ scaleY: 1, opacity: 1, transition: { duration: COVER_S, ease: EASE } })
        .then(() => {
          pending.current = true;
          resetTopOnReveal.current = !href.includes("#");
          router.push(href);
          // Defensive: never leave the screen covered if pathname never changes.
          safety.current = setTimeout(reveal, 1500);
          navigating.current = false;
        });
    },
    [reduceMotion, router, controls, reveal]
  );

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as HTMLElement).closest("a");
      if (!anchor) return;
      const raw = anchor.getAttribute("href");
      if (!raw || raw.startsWith("#") || anchor.hasAttribute("download")) return;
      if (anchor.target && anchor.target !== "_self") return;

      let url: URL;
      try {
        url = new URL(raw, location.href);
      } catch {
        return;
      }
      if (url.origin !== location.origin) return;
      // A same-route click can't change pathname -> reveal would never fire.
      if (url.pathname === pathname && !url.search && !url.hash) return;

      // Next's <Link> bails out when defaultPrevented is set, so no double push.
      // We intentionally do NOT stopPropagation: ProgressBar's listener still runs.
      e.preventDefault();
      navigate(url.pathname + url.search + url.hash);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [navigate, pathname]);

  useEffect(() => () => {
    if (safety.current) clearTimeout(safety.current);
  }, []);

  return (
    <>
      <AnimatePresence mode="wait" initial={false} onExitComplete={() => reveal()}>
        <motion.div
          key={pathname}
          variants={reduceMotion ? undefined : contentVariants}
          initial={reduceMotion ? false : "initial"}
          animate={reduceMotion ? undefined : "enter"}
          exit={reduceMotion ? undefined : "exit"}
        >
          {children}
        </motion.div>
      </AnimatePresence>

      {/* No MotionConfig / useReducedMotion -> no framer-motion reduced-motion notice.
          Reduced-motion users get an instant router push and no overlay at all. */}
      {!reduceMotion ? (
        <motion.div
          className="page-transition-overlay"
          style={{ transformOrigin: revealing ? "top" : "bottom" }}
          initial={{ scaleY: 0, opacity: 0 }}
          animate={controls}
          aria-hidden="true"
        />
      ) : null}
    </>
  );
}
