"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { NAV_ITEMS, isActiveHref } from "@/lib/navigation/items";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { ThemeUtility } from "./ThemeUtility";

const SPRING = { type: "spring", stiffness: 500, damping: 40 } as const;

/**
 * M3 navigation rail for medium/expanded layouts.
 * The active indicator is one shared element that springs between destinations.
 */
export function NavigationRail() {
  const pathname = usePathname() ?? "/";
  const reduce = useReducedMotion();

  return (
    <nav aria-label="Primary" className="md-rail hidden min-[900px]:flex">
      <Link href="/" className="md-rail__brand" aria-label="Gabriel Nathanael Purba — home">
        <span className="md-brand-mark" aria-hidden="true">
          <span className="m1" />
          <span className="m2" />
          <span className="m3" />
        </span>
      </Link>

      <ul className="md-rail__items">
        {NAV_ITEMS.filter((item) => item.href !== "/").map((item) => {
          const active = isActiveHref(pathname, item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`md-rail-item ${active ? "is-active" : ""}`}
              >
                <span className="md-rail-item__icon">
                  {active ? (
                    <motion.span
                      layoutId="rail-indicator"
                      className="md-rail-item__indicator"
                      transition={reduce ? { duration: 0 } : SPRING}
                    />
                  ) : null}
                  <MaterialIcon name={item.icon} size={24} filled={active} />
                </span>
                <span className="md-rail-item__label">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="md-rail__footer">
        <ThemeUtility />
      </div>
    </nav>
  );
}
