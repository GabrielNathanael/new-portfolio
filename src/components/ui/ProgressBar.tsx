"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import "@material/web/progress/linear-progress.js";

type Phase = "idle" | "loading" | "complete";

/**
 * M3 linear progress indicator for route changes, using the official
 * @material/web component from material-components/material-web.
 * Indeterminate while loading, determinate full on completion, hidden when idle.
 */
export function ProgressBar() {
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>("idle");
  const navigating = useRef(false);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as HTMLElement).closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("http") || href.startsWith("mailto")) return;
      if (anchor.target && anchor.target !== "_self") return;
      let url: URL;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      navigating.current = true;
      setPhase("loading");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // The pathname change is the completion signal.
  useEffect(() => {
    if (!navigating.current) return;
    navigating.current = false;
    setPhase("complete");
  }, [pathname]);

  useEffect(() => {
    if (phase !== "complete") return;
    const timer = window.setTimeout(() => setPhase("idle"), 700);
    return () => window.clearTimeout(timer);
  }, [phase]);

  return (
    <div className="md-progress-track" data-phase={phase} aria-hidden="true">
      <md-linear-progress
        indeterminate={phase === "loading" ? true : undefined}
        value={phase === "complete" ? 1 : 0}
      />
    </div>
  );
}
