"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ThemeUtility } from "./ThemeUtility";

/**
 * Compact-only top app bar: brand + theme toggle. Navigation lives in the
 * desktop rail and the mobile bottom navigation bar, never in the header.
 * Elevates with M3 surface-container + shadow once the page scrolls.
 */
export function AppBar() {
  const [elevated, setElevated] = useState(false);

  useEffect(() => {
    const onScroll = () => setElevated(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`md-app-bar min-[900px]:hidden ${elevated ? "md-app-bar--elevated" : ""}`}>
      <div className="md-app-bar__row">
        <Link href="/" className="md-app-bar__brand">
          <span className="md-brand-mark" aria-hidden="true">
            <span className="m1" />
            <span className="m2" />
            <span className="m3" />
          </span>
          <span className="md-app-bar__title">Gabriel Nathanael Purba</span>
        </Link>
        <div className="ml-auto flex items-center">
          <ThemeUtility />
        </div>
      </div>
    </header>
  );
}
