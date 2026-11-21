"use client";

import { useSyncExternalStore } from "react";

/**
 * SSR-safe reduced-motion detection.
 *
 * framer-motion's `useReducedMotion()` returns the real value on the very first
 * client render but `null` on the server, so any `initial={reduce ? false : …}`
 * branch produces a hydration mismatch. It also prints a dev-only warning.
 * `useSyncExternalStore` with a fixed server snapshot keeps server and first
 * client render identical, then updates after hydration — no warning, no
 * mismatch, and the same behaviour once mounted.
 */
const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function getSnapshot() {
  return window.matchMedia(QUERY).matches;
}

function getServerSnapshot() {
  return false;
}

export function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
