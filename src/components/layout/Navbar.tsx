"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";

type NavLink = { href: string; label: string; icon: ReactNode };

const iconCls = "w-[18px] h-[18px]";
const links: NavLink[] = [
  { href: "/project", label: "Project", icon: <svg className={iconCls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 2 2 7l10 5 10-5-10-5Z"/><path d="m2 12 10 5 10-5"/><path d="m2 17 10 5 10-5"/></svg> },
  { href: "/experience", label: "Experience", icon: <svg className={iconCls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg> },
  { href: "/certificates", label: "Certificates", icon: <svg className={iconCls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m12 3 2.7 5.4 6 .9-4.35 4.2 1.03 6L12 16.8l-5.38 2.8 1.03-6L3.3 9.3l6-.9L12 3Z"/></svg> },
  { href: "/about", label: "About", icon: <svg className={iconCls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.25"/><path d="M5 19.5c0-3.3 3.1-5.5 7-5.5s7 2.2 7 5.5"/></svg> },
  { href: "/contact", label: "Contact", icon: <svg className={iconCls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 3 9.5 14.5"/><path d="M21 3 14.5 21l-5-6.5L3 9.5 21 3Z"/></svg> },
];

const homeIcon = <svg className={iconCls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3 3 10v10h6v-6h6v6h6V10L12 3Z"/></svg>;

function ThemeIcon({ dark }: { dark: boolean }) {
  return dark ? (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77"/></svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3c.2 0 .4 0 .6.02A7 7 0 0 0 21 12.2c0 .2 0 .4 0 .59Z"/></svg>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [railOpen, setRailOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const mobileBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (pathname === "/") {
      document.documentElement.style.removeProperty("--nav-rail-width");
      return;
    }
    const root = document.documentElement;
    const apply = () => {
      if (window.innerWidth >= 768 && railOpen) {
        root.style.setProperty("--nav-rail-width", "14rem");
      } else {
        root.style.removeProperty("--nav-rail-width");
      }
    };
    apply();
    window.addEventListener("resize", apply);
    return () => {
      window.removeEventListener("resize", apply);
      root.style.removeProperty("--nav-rail-width");
    };
  }, [railOpen, pathname]);

  useEffect(() => {
    if (!railOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setRailOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [railOpen]);

  const toggleTheme = useCallback(async (ref: React.RefObject<HTMLButtonElement | null>) => {
    const next = (resolvedTheme || theme) === "dark" ? "light" : "dark";
    if (!document.startViewTransition || !ref.current) {
      setTheme(next);
      return;
    }
    const { top, left, width, height } = ref.current.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );
    const transition = document.startViewTransition(() => {
      setTheme(next);
    });
    await transition.ready;
    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${maxRadius}px at ${x}px ${y}px)`,
        ],
      },
      {
        duration: 500,
        easing: "ease-in-out",
        pseudoElement: "::view-transition-new(root)",
      }
    );
  }, [resolvedTheme, theme, setTheme]);

  if (pathname === "/") return null;

  const isDark = (resolvedTheme || theme) === "dark";
  const dockItems = [{ href: "/", label: "Home", icon: homeIcon }, ...links];

  return (
    <>
      {/* Desktop navigation */}
      {!railOpen && (
        <button
          type="button"
          onClick={() => setRailOpen(true)}
          aria-label="Open navigation"
          className="hidden md:inline-flex fixed left-4 top-4 z-50 h-11 w-11 items-center justify-center rounded-xl border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-raised)_82%,transparent)] backdrop-blur-xl text-[var(--foreground)] hover:border-[color-mix(in_srgb,var(--accent)_35%,var(--border))] hover:text-[var(--accent)] shadow-[0_8px_24px_rgb(var(--shadow-color)/0.08)] transition-colors duration-200"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        </button>
      )}
      {railOpen && (
        <aside
          data-nav-rail
          className="hidden md:flex fixed left-0 top-0 bottom-0 z-50 w-[14rem] flex-col justify-between border-r border-[var(--border)] bg-[color-mix(in_srgb,var(--background)_84%,transparent)] backdrop-blur-xl py-5 px-3 shadow-[0_20px_50px_rgb(var(--shadow-color)/0.12)]"
        >
          <div className="flex flex-col gap-2 w-full">
            <div className="flex items-center justify-between gap-2 px-1">
              <Link
                href="/"
                className="group/home flex items-center gap-3 h-10 rounded-xl px-2 no-underline text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-[color-mix(in_srgb,var(--surface-raised)_92%,transparent)] transition-colors duration-200 min-w-0"
                aria-label="Home"
              >
                <span className="flex h-5 w-5 items-center justify-center shrink-0 text-[var(--foreground-faint)] group-hover/home:text-[var(--accent-strong)] transition-colors duration-200">
                  {homeIcon}
                </span>
                <span className="text-[0.72rem] font-medium tracking-[0.06em] text-[var(--foreground)] truncate">Gabriel Nathanael</span>
              </Link>
              <button
                type="button"
                onClick={() => setRailOpen(false)}
                aria-label="Close navigation"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-[color-mix(in_srgb,var(--surface-raised)_92%,transparent)] transition-colors duration-200"
              >
                <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>
          </div>

          <nav aria-label="Primary" className="flex-1 flex items-center py-6 w-full">
            <ol className="flex flex-col gap-2 list-none m-0 p-0 w-full">
              {links.map((link) => {
                const active = pathname === link.href || pathname.startsWith(link.href + "/");
                return (
                  <li key={link.href} className="w-full">
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className={[
                        "group/link relative flex items-center h-10 w-full gap-3 rounded-xl px-3 no-underline transition-all duration-200",
                        active
                          ? "text-[var(--foreground)] bg-[color-mix(in_srgb,var(--accent-subtle)_40%,transparent)] hover:bg-[color-mix(in_srgb,var(--accent-subtle)_55%,transparent)]"
                          : "text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-[color-mix(in_srgb,var(--surface-raised)_92%,transparent)]",
                      ].join(" ")}
                    >
                      <span className={[
                        "flex h-5 w-5 items-center justify-center shrink-0 transition-colors duration-200",
                        active ? "text-[var(--accent)]" : "text-[var(--foreground-faint)] group-hover/link:text-[var(--accent-strong)]",
                      ].join(" ")}>
                        {link.icon}
                      </span>
                      <span className="text-[0.78rem] font-medium tracking-[0.1em] uppercase whitespace-nowrap">{link.label}</span>
                      {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />}
                    </Link>
                  </li>
                );
              })}
            </ol>
          </nav>

          <div className="flex flex-col gap-2 w-full">
            {mounted && (
              <button
                ref={btnRef}
                onClick={() => toggleTheme(btnRef)}
                aria-label="Toggle theme"
                className="relative flex items-center h-10 w-full gap-3 rounded-xl border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-raised)_55%,transparent)] px-3 text-[var(--foreground)] hover:border-[color-mix(in_srgb,var(--accent)_35%,var(--border))] hover:text-[var(--accent)] transition-colors duration-200"
              >
                <span className="flex h-5 w-5 items-center justify-center shrink-0">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span key={isDark ? "sun" : "moon"} initial={{ y: 6, opacity: 0, rotate: -20 }} animate={{ y: 0, opacity: 1, rotate: 0 }} exit={{ y: -6, opacity: 0, rotate: 20 }} transition={{ duration: 0.18 }} className="inline-flex">
                      <ThemeIcon dark={isDark} />
                    </motion.span>
                  </AnimatePresence>
                </span>
                <span className="text-[0.78rem] font-medium tracking-[0.08em] uppercase whitespace-nowrap">Theme</span>
              </button>
            )}
          </div>
        </aside>
      )}

      {/* Mobile dock */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed inset-x-0 bottom-0 z-50 flex justify-center px-3 pointer-events-none"
        style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom, 0px))" }}
      >
        <div className="pointer-events-auto flex w-full max-w-[26rem] items-center gap-1 rounded-[1.75rem] border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-raised)_88%,transparent)] backdrop-blur-xl p-1.5 shadow-[0_12px_40px_rgb(var(--shadow-color)/0.14)] [transform:translateZ(0)]">
          <ol className="flex flex-1 items-center gap-0.5 list-none m-0 p-0 min-w-0">
            {dockItems.map((item) => {
              const active = item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <li key={item.href} className="flex-1 min-w-0">
                  <Link
                    href={item.href}
                    aria-label={item.label}
                    aria-current={active ? "page" : undefined}
                    className={[
                      "relative flex h-11 w-full items-center justify-center rounded-2xl no-underline transition-all duration-200",
                      active
                        ? "text-[var(--accent)] bg-[color-mix(in_srgb,var(--accent-subtle)_45%,transparent)]"
                        : "text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-[color-mix(in_srgb,var(--surface)_55%,transparent)]",
                    ].join(" ")}
                  >
                    <span className="flex h-5 w-5 items-center justify-center">{item.icon}</span>
                    {active && <span className="absolute bottom-1.5 h-1 w-1 rounded-full bg-[var(--accent)]" aria-hidden="true" />}
                  </Link>
                </li>
              );
            })}
          </ol>
          {mounted && (
            <button
              ref={mobileBtnRef}
              onClick={() => toggleTheme(mobileBtnRef)}
              aria-label="Toggle theme"
              className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-transparent text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-[color-mix(in_srgb,var(--surface)_55%,transparent)] transition-colors duration-200"
            >
              <ThemeIcon dark={isDark} />
            </button>
          )}
        </div>
      </nav>
    </>
  );
}
