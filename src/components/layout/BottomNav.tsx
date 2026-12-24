"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { BOTTOM_NAV_HREFS, NAV_ITEMS, isActiveHref } from "@/lib/navigation/items";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

const SPRING = { type: "spring", stiffness: 500, damping: 40 } as const;

const items = BOTTOM_NAV_HREFS.map(
  (href) => NAV_ITEMS.find((item) => item.href === href)!
);

/** M3 navigation bar for compact layouts. */
export function BottomNav() {
  const pathname = usePathname() ?? "/";
  const reduce = useReducedMotion();

  return (
    <nav aria-label="Primary" className="md-bottom-nav min-[900px]:hidden">
      {items.map((item) => {
        const active = isActiveHref(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`md-bottom-nav-item ${active ? "is-active" : ""}`}
          >
            <span className="md-bottom-nav-item__icon">
              {active ? (
                <motion.span
                  layoutId="bottom-nav-indicator"
                  className="md-bottom-nav-item__indicator"
                  transition={reduce ? { duration: 0 } : SPRING}
                />
              ) : null}
              <MaterialIcon name={item.icon} size={24} filled={active} />
            </span>
            <span className="md-bottom-nav-item__label">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
