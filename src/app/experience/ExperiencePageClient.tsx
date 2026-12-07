"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PageFlowFooter } from "@/components/layout/PageFlowFooter";
import { AtmosphereCanvas } from "@/components/motion/AtmosphereCanvas";
import {
  useStoryMotion,
  type StoryMotionApi,
} from "@/components/motion/useStoryMotion";
import { usePrefersReducedMotion } from "@/components/motion/usePrefersReducedMotion";
import type { Experience } from "@/lib/contentful/types";

interface Props {
  experiences: Experience[];
}

function formatMonthYear(dateStr: string | null | undefined): string {
  if (!dateStr) return "Present";
  const [year, month] = dateStr.split("-");
  if (!year) return "—";
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const m = month ? parseInt(month, 10) - 1 : -1;
  return `${m >= 0 && m < 12 ? names[m] + " " : ""}${year}`;
}

function formatPeriod(
  startDate: string | null | undefined,
  endDate: string | null | undefined,
  isCurrent: boolean
): string {
  return `${formatMonthYear(startDate)} — ${isCurrent ? "Present" : formatMonthYear(endDate)}`;
}

function yearOf(dateStr: string | null | undefined): string | null {
  if (!dateStr) return null;
  const [year] = dateStr.split("-");
  return year || null;
}

function unique(values: string[]): string[] {
  return Array.from(new Set(values.map((v) => v.trim()).filter(Boolean)));
}

/** Secondary facts: employment type and location only. "Current" is a dedicated badge. */
function MetaLine({ exp }: { exp: Experience }) {
  const parts = [exp.employmentType, exp.location].filter(Boolean);
  if (parts.length === 0) return null;
  return (
    <p className="exp-meta">
      {parts.map((part, i) => (
        <span key={`${part}-${i}`}>
          {i > 0 && <span aria-hidden="true"> · </span>}
          {part}
        </span>
      ))}
    </p>
  );
}

/**
 * The detail half of a role: description, then a compact two-column group of
 * responsibilities alongside technologies/tools and related project links.
 */
function ExperienceDetails({ exp }: { exp: Experience }) {
  const tools = exp.tools ?? [];
  const techAndTools = unique([...(exp.technologies ?? []), ...tools]);
  const hasResponsibilities = (exp.responsibilities?.length ?? 0) > 0;
  const hasProjects = (exp.projectWebsite?.length ?? 0) > 0;

  return (
    <div className="exp-details">
      {exp.description && <p className="exp-summary">{exp.description}</p>}

      {hasResponsibilities || techAndTools.length > 0 || hasProjects ? (
        <div className="exp-detail-grid">
          {hasResponsibilities && (
            <div className="exp-detail-col">
              <p className="exp-group-title">Responsibilities</p>
              <ul className="exp-list">
                {exp.responsibilities!.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="exp-detail-col">
            {techAndTools.length > 0 && (
              <>
                <p className="exp-group-title">
                  {exp.technologies?.length && tools.length
                    ? "Technologies & tools"
                    : tools.length
                      ? "Tools"
                      : "Technologies"}
                </p>
                <ul className="exp-chips">
                  {techAndTools.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </>
            )}

            {hasProjects && (
              <div className="exp-projects">
                <p className="exp-group-title">Related projects</p>
                <div className="exp-links">
                  {exp.projectWebsite!.map((pw) => (
                    <a
                      key={`${pw.title}-${pw.url}`}
                      href={pw.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {pw.title} <span aria-hidden="true">↗</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function ExperiencePageClient({ experiences }: Props) {
  const pageRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const reduceMotion = !!prefersReducedMotion;

  const derived = useMemo(() => {
    const first = experiences[0];
    const last = experiences[experiences.length - 1];
    const startYear = yearOf(first?.startDate);
    const endIsPresent = experiences.some((e) => e.iscurrent) || !last?.endDate;
    const endYear = endIsPresent ? "Present" : yearOf(last?.endDate) || yearOf(last?.startDate);
    const currentRoles = experiences.filter((e) => e.iscurrent);
    return {
      count: experiences.length,
      startYear,
      endYear,
      currentRoles,
    };
  }, [experiences]);

  // Atmosphere + non-scrub intro come from the shared story engine.
  const setupHero = useCallback((api: StoryMotionApi) => {
    const { gsap, q, reduce, simplify } = api;
    if (reduce) return;

    const heroSection = q("[data-page-hero]")[0];
    const heading = q("[data-hero-title]")[0];
    const layers = q(".exp-hero [data-hero-el]");
    const rule = q("[data-hero-rule]");

    // Proven flash-free intro (about/contact): opacity 1 in BOTH from and to
    // states, so SSR and hydration paint identically. Only transforms/filter
    // move; from-states are applied synchronously by the explicit fromTo calls.
    const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
    if (heading) {
      intro.fromTo(heading,
        { opacity: 1, y: 16, filter: "blur(6px)" },
        { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.95 }, 0);
    }
    if (layers.length) {
      intro.fromTo(layers,
        { opacity: 1, y: 14 },
        { opacity: 1, y: 0, stagger: 0.07, duration: 0.9 }, 0.08);
    }
    if (rule.length) {
      intro.fromTo(rule,
        { opacity: 1, scaleX: 0, transformOrigin: "left center" },
        { opacity: 1, scaleX: 1, duration: 0.95 }, 0.08);
    }

    // Force-complete in either scroll direction if the hero exits mid-intro.
    if (heroSection) {
      ScrollTrigger.create({
        trigger: heroSection,
        start: "bottom top",
        once: true,
        onLeave: () => intro.progress(1),
        onEnterBack: () => intro.progress(1),
      });
    }

    // Scroll beat on decorative layers only — no pin, no opacity flips.
    // Desktop only — scrubbed drift reverses with scroll direction.
    if (heroSection && !simplify) {
      const glow = q(".exp-hero-glow");
      const drift = gsap.timeline({
        scrollTrigger: {
          trigger: heroSection,
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        },
      });
      if (glow.length) drift.to(glow, { xPercent: -8, scale: 1.06, ease: "none" }, 0);
      if (rule.length) drift.to(rule, { xPercent: 2, ease: "none" }, 0);
      if (layers.length) drift.to(layers, { yPercent: -6, ease: "none" }, 0);
    }
  }, []);

  // Lenis is disabled here: native scroll + ScrollTrigger snap avoids the
  // double-jump where Lenis inertia pushed past the snapped panel.
  useStoryMotion(pageRef, setupHero, { lenis: false });

  /**
   * The horizontal story. Pinned + scrubbed + snapped on desktop, with a
   * measurement guard: if any panel's real content is taller than the *clipped*
   * viewport height, we switch to a native scroll-snap track so nothing is
   * clipped. Mobile is handled by CSS (stacked editorial panels, no pin).
   *
   * Everything lives in a gsap.matchMedia context so ScrollTriggers/pins are
   * reverted automatically when the breakpoint changes or on unmount. A short
   * debounced rebuild re-runs the fit guard on resize (including height-only
   * changes, which matchMedia alone does not observe).
   */
  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;
    const section = root.querySelector<HTMLElement>(".exp-horizontal");
    const track = root.querySelector<HTMLElement>("[data-exp-track]");
    const viewport = root.querySelector<HTMLElement>(".exp-viewport");
    const dots = Array.from(root.querySelectorAll<HTMLElement>("[data-exp-dot]"));
    const fill = root.querySelector<HTMLElement>("[data-exp-fill]");
    const panels = Array.from(root.querySelectorAll<HTMLElement>(".exp-panel"));
    if (!section || !track || !viewport || panels.length === 0) return;

    gsap.registerPlugin(ScrollTrigger);
    let mm: ReturnType<typeof gsap.matchMedia> | null = null;
    let cancelled = false;
    let resizeTimer = 0;
    const steps = Math.max(1, panels.length - 1);
    const inners = panels.map((panel) =>
      panel.querySelector<HTMLElement>(".exp-panel-inner")
    );

    const resetUi = () => {
      section.classList.remove("exp-native");
      dots.forEach((dot) => { dot.dataset.active = "false"; });
      if (dots[0]) dots[0].dataset.active = "true";
      if (fill) gsap.set(fill, { scaleX: 0 });
    };

    const build = () => {
      if (cancelled) return;
      mm = gsap.matchMedia();

      mm.add("(min-width: 900px)", () => {
        // Measure in the pinned layout. Reading clientHeight forces a reflow,
        // so this is correct even if the native fallback was active before.
        // The stage is a fixed-height flex column: after padding + gap +
        // progress rail the viewport flex-shrinks, and its clientHeight is
        // the REAL clipped height (not window.innerHeight minus a magic 32).
        section.classList.remove("exp-native");
        const available = viewport.clientHeight || window.innerHeight - 80;
        const fits = panels.every((panel) => {
          const inner = panel.querySelector<HTMLElement>(".exp-panel-inner");
          return !inner || inner.scrollHeight <= available + 1;
        });

        if (reduceMotion || panels.length < 2 || !fits) {
          section.classList.add("exp-native");
          return () => resetUi();
        }

        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
        // Roughly three quarters of a viewport of scroll per panel transition
        // (was a full track-width, ~2560px). Same three stops, less dead scroll.
        const scrollDistance = () => Math.max(1, Math.round(window.innerHeight * 0.75 * steps));
        const setFill = fill ? gsap.quickTo(fill, "scaleX", { duration: 0.35, ease: "power2.out" }) : null;

        // Hide the incoming panels before any scroll so their entrance is
        // driven purely by the main timeline's progress below.
        inners.forEach((inner, i) => {
          if (inner && i > 0) gsap.set(inner, { opacity: 0, y: 26 });
        });

        // A single pinned, scrubbed timeline drives the whole story. Panel
        // entrances are computed from its progress instead of child
        // ScrollTriggers with `containerAnimation`: cross-referenced triggers
        // are the source of GSAP's "Cannot read properties of undefined
        // (reading 'end')" when a matchMedia context is reverted during a
        // refresh. This keeps the visual behavior with no fragile references.
        gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${scrollDistance()}`,
            // Instant follow: the painted x never lags the snap tween's scroll
            // position, so there is nothing to "catch up" after the wheel stops.
            scrub: true,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            snap: {
              // Explicit nearest-panel rounding guarantees exactly N stops.
              snapTo: (value: number) => Math.round(value * steps) / steps,
              duration: { min: 0.35, max: 0.45 },
              delay: 0.05,
              ease: "power2.inOut",
              directional: false,
              inertia: false,
            },
            onUpdate: (self) => {
              setFill?.(self.progress);
              const active = Math.round(self.progress * steps);
              dots.forEach((dot, i) => {
                const value = i === active ? "true" : "false";
                if (dot.dataset.active !== value) dot.dataset.active = value;
              });
              // Eased entrance as each subsequent role enters from the right.
              inners.forEach((inner, i) => {
                if (!inner || i === 0) return;
                const from = Math.max(0, (i - 0.9) / steps);
                const to = Math.min(1, (i - 0.45) / steps);
                const local = gsap.utils.clamp(
                  0, 1, (self.progress - from) / Math.max(0.0001, to - from)
                );
                gsap.set(inner, { opacity: local, y: (1 - local) * 26 });
              });
            },
          },
        });

        return () => {
          // gsap.matchMedia reverts the tweens/ScrollTriggers for us; only
          // restore DOM/UI state here.
          resetUi();
          gsap.set(track, { clearProps: "transform" });
        };
      });
    };

    // Coalesce refreshes into one per frame, outside the synchronous
    // revert/build stack. Refreshing while triggers are being torn down is
    // what can leave GSAP iterating a stale trigger array (the undefined
    // `.end` crash).
    let refreshRaf = 0;
    const scheduleRefresh = () => {
      if (refreshRaf) return;
      refreshRaf = requestAnimationFrame(() => {
        refreshRaf = 0;
        if (!cancelled) ScrollTrigger.refresh();
      });
    };

    const rebuild = () => {
      mm?.revert();
      mm = null;
      build();
      scheduleRefresh();
    };

    // Measure after webfonts settle so the fit guard is truthful.
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) { build(); scheduleRefresh(); }
      });
    } else {
      build();
      scheduleRefresh();
    }

    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(rebuild, 180);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelled = true;
      window.clearTimeout(resizeTimer);
      if (refreshRaf) cancelAnimationFrame(refreshRaf);
      window.removeEventListener("resize", onResize);
      mm?.revert();
      mm = null;
      section.classList.remove("exp-native");
    };
  }, [reduceMotion, experiences.length]);

  const spanText = derived.startYear
    ? `${derived.startYear} — ${derived.endYear ?? "Present"}`
    : null;
  const currentText = derived.currentRoles.length > 0
    ? derived.currentRoles.map((r) => `${r.position} at ${r.company}`).join(" and ")
    : null;

  return (
    <div className="story-root">
      <AtmosphereCanvas />
      <div ref={pageRef} className="page-story page-offset">
        <article aria-label="Experience of Gabriel Nathanael Purba">
          {/* ===== OPENING ===== */}
          <section data-page-hero className="exp-hero relative overflow-hidden">
            <div
              className="exp-hero-glow pointer-events-none absolute left-[8%] top-[-12%] h-[52vh] w-[34vw] rounded-full blur-3xl opacity-70"
              aria-hidden="true"
              data-parallax="22"
              style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--accent) 14%, transparent), transparent 70%)" }}
            />
            <div className="exp-hero-stage pin-stage">
              <div className="container relative flex min-h-svh flex-col justify-center py-20 sm:py-24">
                <h1
                  data-hero-title
                  data-split="words"
                  className="display vel-skew text-[clamp(3rem,9vw,8rem)] leading-[0.92] max-w-5xl"
                >
                  Where I&apos;ve worked.
                </h1>
                <div data-hero-rule className="edge-rule my-8 sm:my-10" aria-hidden="true" />
                <div className="grid grid-cols-12 gap-x-8 gap-y-6 items-end max-w-4xl">
                  <p
                    data-hero-el
                    className="col-span-12 md:col-span-7 text-base sm:text-lg leading-relaxed text-[var(--foreground-muted)]"
                  >
                    My <span className="accent-word">roles and responsibilities</span>, from the most recent back to the start.
                  </p>
                  <div
                    data-hero-el
                    className="col-span-12 md:col-span-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[var(--foreground-muted)] md:justify-end"
                  >
                    <span className="tabular-nums">
                      {derived.count} {derived.count === 1 ? "role" : "roles"}
                    </span>
                    {spanText ? <span className="tabular-nums">{spanText}</span> : null}
                    {currentText ? <span className="text-[var(--accent-strong)]">Currently · {currentText}</span> : null}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ===== ROLES — horizontal, scroll-driven, chronological ===== */}
          {experiences.length > 0 ? (
            <section className="exp-horizontal" aria-label="Professional roles" data-lenis-prevent>
              <div className="exp-stage">
                <div className="exp-viewport">
                  <div className="exp-track" data-exp-track>
                    {experiences.map((exp) => (
                      <article key={exp.id} className="exp-panel">
                        <div className="exp-panel-inner">
                          <div className="exp-head">
                            <p className="exp-period">
                              {formatPeriod(exp.startDate, exp.endDate, exp.iscurrent)}
                            </p>
                            {exp.iscurrent && <span className="exp-current">Current</span>}
                          </div>

                          <div className="exp-identity">
                            <h2 className="exp-company display">{exp.company}</h2>
                            <p className="exp-role">{exp.position}</p>
                            <MetaLine exp={exp} />
                            {exp.website ? (
                              <a
                                href={exp.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="explore-link exp-site"
                              >
                                Company site <span className="explore-arrow" aria-hidden="true">↗</span>
                              </a>
                            ) : null}
                          </div>

                          <ExperienceDetails exp={exp} />
                        </div>
                      </article>
                    ))}
                  </div>
                </div>

                <div className="exp-progress" aria-hidden="true">
                  <span className="exp-progress-line">
                    <span className="exp-progress-fill" data-exp-fill />
                  </span>
                  <span className="exp-dots">
                    {experiences.map((exp, i) => (
                      <span
                        key={exp.id}
                        className="exp-dot"
                        data-exp-dot
                        data-active={i === 0 ? "true" : "false"}
                      />
                    ))}
                  </span>
                </div>
              </div>
            </section>
          ) : null}

                    <PageFlowFooter currentHref="/experience" />
        </article>
      </div>
    </div>
  );
}
