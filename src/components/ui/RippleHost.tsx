"use client";

import { useEffect } from "react";

const RIPPLE_TARGET =
  ".md-btn, .md-chip, .md-icon-button, .md-fab, .md-list-item, .md-card--interactive, .md-rail-item, .md-bottom-nav-item";

/**
 * Material ripple for every M3 interactive surface, from the pointer origin.
 * One delegated listener, no per-component wiring.
 */
export function RippleHost() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const onPointerDown = (event: PointerEvent) => {
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>(RIPPLE_TARGET);
      if (!target) return;
      if (target.matches(":disabled, [aria-disabled='true']")) return;

      const rect = target.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2;
      const wave = document.createElement("span");
      wave.className = "md-ripple-wave";
      wave.style.width = `${size}px`;
      wave.style.height = `${size}px`;
      wave.style.left = `${event.clientX - rect.left - size / 2}px`;
      wave.style.top = `${event.clientY - rect.top - size / 2}px`;
      target.appendChild(wave);
      wave.addEventListener("animationend", () => wave.remove(), { once: true });
    };

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  return null;
}
