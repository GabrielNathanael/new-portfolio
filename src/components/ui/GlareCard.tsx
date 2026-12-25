"use client";

import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * GlareCard — pointer-tracking tilt + glare highlight (Linear-style).
 * Adapted from Aceternity UI's GlareCard (https://ui.aceternity.com/components/glare-card).
 * Disabled entirely under reduced motion.
 */
export function GlareCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = !!useReducedMotion();
  const [style, setStyle] = useState({ rx: 0, ry: 0, x: 50, y: 50, opacity: 0 });

  const onMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width) * 100;
    const py = ((event.clientY - rect.top) / rect.height) * 100;
    setStyle({
      rx: -((py - 50) / 50) * 6,
      ry: ((px - 50) / 50) * 6,
      x: px,
      y: py,
      opacity: 1,
    });
  };

  const onLeave = () => setStyle({ rx: 0, ry: 0, x: 50, y: 50, opacity: 0 });

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`relative [perspective:900px] ${className}`}
    >
      <div
        className="relative h-full w-full transition-transform duration-300 ease-out will-change-transform"
        style={
          reduce
            ? undefined
            : { transform: `rotateX(${style.rx}deg) rotateY(${style.ry}deg)` }
        }
      >
        {children}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: style.opacity,
            background: `radial-gradient(520px circle at ${style.x}% ${style.y}%, rgba(255,255,255,0.38), transparent 45%)`,
          }}
        />
      </div>
    </div>
  );
}
