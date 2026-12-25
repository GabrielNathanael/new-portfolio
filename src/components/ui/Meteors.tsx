"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";

/**
 * Meteors — a shower of diagonal shooting-star streaks.
 * Adapted from Magic UI's Meteors component (MIT License,
 * https://github.com/magicuidesign/magicui): https://magicui.design/docs/components/meteors
 * The parent must be `position: relative` with `overflow: hidden`.
 */
export function Meteors({
  number = 20,
  minDelay = 0.2,
  maxDelay = 1.2,
  minDuration = 2,
  maxDuration = 10,
  angle = 215,
}: {
  number?: number;
  minDelay?: number;
  maxDelay?: number;
  minDuration?: number;
  maxDuration?: number;
  angle?: number;
}) {
  const [meteorStyles, setMeteorStyles] = useState<CSSProperties[]>([]);

  useEffect(() => {
    const styles = Array.from({ length: number }, () => ({
      "--angle": `${-angle}deg`,
      top: "-5%",
      left: `${Math.floor(Math.random() * 100)}%`,
      animationDelay: `${Math.random() * (maxDelay - minDelay) + minDelay}s`,
      animationDuration: `${Math.floor(Math.random() * (maxDuration - minDuration) + minDuration)}s`,
    })) as CSSProperties[];
    setMeteorStyles(styles);
  }, [number, minDelay, maxDelay, minDuration, maxDuration, angle]);

  return (
    <>
      {meteorStyles.map((style, index) => (
        <span
          key={index}
          style={style}
          className="md-meteor pointer-events-none absolute h-[3px] w-[3px] rounded-full bg-[var(--md-sys-color-on-tertiary-container)] motion-reduce:hidden"
          aria-hidden="true"
        >
          <span className="pointer-events-none absolute top-1/2 h-px w-[64px] -translate-y-1/2 bg-[linear-gradient(to_right,var(--md-sys-color-on-tertiary-container),transparent)]" />
        </span>
      ))}
    </>
  );
}
