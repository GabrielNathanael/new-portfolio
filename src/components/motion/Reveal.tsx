"use client";

import { useEffect, useRef, useState } from "react";

/** M3 emphasized easing values, kept for components that animate in JS. */
export const EASE_M3: [number, number, number, number] = [0.2, 0, 0, 1];
export const EASE_M3_DECELERATE: [number, number, number, number] = [0.05, 0.7, 0.1, 1];
export const SPRING_M3 = { type: "spring", stiffness: 380, damping: 32 } as const;

/**
 * Scroll-triggered entrance built on M3 motion: short distance, emphasized
 * decelerate, plays once. Implemented with CSS + IntersectionObserver so the
 * server and client markup match exactly (no inline animation styles at SSR).
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 24,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { rootMargin: "-6% 0px" }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`md-reveal ${shown ? "is-shown" : ""} ${className ?? ""}`}
      style={
        {
          "--reveal-delay": `${delay}ms`,
          "--reveal-y": `${y}px`,
        } as React.CSSProperties
      }
    >
      {children}
    </div>
  );
}
