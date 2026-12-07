"use client";

import { useEffect, useState } from "react";

/**
 * True on touch/small viewports (the same threshold the GSAP engines use
 * for `simplify`): coarse pointer at any width, or below a 768px viewport.
 * Starts false on the server/first paint, then subscribes to the query so
 * SSR markup matches the desktop (GSAP) path and flips once on touch
 * devices after mount.
 */
export function useCoarseMobile() {
  const [coarseMobile, setCoarseMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: coarse), (max-width: 767px)");
    const update = () => setCoarseMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return coarseMobile;
}

/**
 * The one mobile entrance animation: a plain fade-up, played once when
 * the element enters the viewport. Transform + opacity only — no scrub,
 * no clip-path, no parallax. Spread only when `useCoarseMobile()` is
 * true; on desktop these props are omitted entirely and GSAP owns the
 * element as before.
 */
export function mobileFadeProps(enabled: boolean) {
  if (!enabled) return {};
  return {
    initial: { opacity: 0, y: 28 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-8% 0px -8% 0px" },
    transition: { duration: 0.6, ease: "easeOut" as const },
  };
}
