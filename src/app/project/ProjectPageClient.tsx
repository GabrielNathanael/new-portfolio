"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/components/motion/usePrefersReducedMotion";
import { mobileFadeProps, useCoarseMobile } from "@/components/motion/useCoarseMobile";
import { PageFlowFooter } from "@/components/layout/PageFlowFooter";
import { AtmosphereCanvas } from "@/components/motion/AtmosphereCanvas";
import {
  useStoryMotion,
  type StoryMotionApi,
} from "@/components/motion/useStoryMotion";
import type { Project } from "@/lib/contentful/types";

interface ProjectPageClientProps {
  highlights: Project[];
  archive: Project[];
  totalCount: number;
}

const ease = [0.16, 1, 0.3, 1] as const;

/** Two archive/feature images are the LCP candidates on this page. */
function isLcpProject(project: Project): boolean {
  const src = project.image || "";
  return src.includes("569shots_so.webp") || src.includes("seoanalyzer.png");
}

/** Keep card/scene descriptions scannable; the modal shows the full text. */
function shortDescription(text: string, max = 180): string {
  if (!text || text.length <= max) return text;
  const slice = text.slice(0, max);
  const cut = slice.lastIndexOf(" ");
  return `${(cut > 100 ? slice.slice(0, cut) : slice).trim()}…`;
}

function ProjectModal({
  project,
  onClose,
  dialogRef,
  closeRef,
  reduce,
}: {
  project: Project;
  onClose: () => void;
  dialogRef: React.RefObject<HTMLDivElement | null>;
  closeRef: React.RefObject<HTMLButtonElement | null>;
  reduce: boolean;
}) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => closeRef.current?.focus(), 0);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); return; }
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, closeRef, dialogRef]);

  const tags = Array.isArray(project.tags) ? project.tags : [];
  return (
    <>
      <motion.div
        className="fixed inset-0 z-50 bg-[var(--overlay)] backdrop-blur-sm"
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={reduce ? undefined : { opacity: 0 }}
        transition={{ duration: reduce ? 0 : 0.3 }}
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="fixed inset-0 z-50 overflow-y-auto p-3 sm:p-6" onClick={onClose}>
        <div className="min-h-full flex items-center justify-center">
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={project.title}
            initial={reduce ? false : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: reduce ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl max-h-[92svh] overflow-hidden border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-raised)_94%,transparent)] grid md:grid-cols-[1.1fr_0.9fr]"
          >
            <button
              ref={closeRef}
              onClick={onClose}
              aria-label="Close project details"
              className="absolute top-3 right-3 z-20 h-11 w-11 inline-flex items-center justify-center rounded-xl border border-[var(--border)] bg-[color-mix(in_srgb,var(--background)_70%,transparent)] text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
            </button>
            <div className="relative min-h-[240px] md:min-h-[480px] bg-[color-mix(in_srgb,var(--surface)_55%,transparent)] p-4 sm:p-7 flex items-center justify-center overflow-hidden">
              <Image src={project.image} alt={project.title} fill className="object-contain p-4 sm:p-7" sizes="(max-width: 768px) 100vw, 55vw" priority loading="eager" fetchPriority="high" />
            </div>
            <div className="p-6 sm:p-8 flex flex-col gap-4 overflow-y-auto">
              <div className="flex items-center gap-3 flex-wrap pr-12">
                <span className="text-label text-[var(--accent-strong)]">{project.projectType}</span>
                <span className="text-label text-[var(--foreground-faint)]">{project.year}</span>
              </div>
              <h2 className="display text-[clamp(1.7rem,3vw,2.4rem)] leading-[0.95]">{project.title}</h2>
              <p className="text-[var(--foreground-muted)] leading-relaxed">{project.description}</p>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {tags.map((tag) => <span key={tag} className="tag !text-[0.78rem] !py-1 !px-2.5">{tag}</span>)}
                </div>
              )}
              <div className="mt-auto pt-4 border-t border-[var(--border)] flex flex-wrap gap-2.5">
                {project.demoUrl && <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className="btn btn-accent !py-2.5 !px-4 text-sm">Live demo</a>}
                {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !py-2.5 !px-4 text-sm">GitHub</a>}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
}

export function ProjectPageClient({
  highlights = [],
  archive = [],
  totalCount = 0,
}: ProjectPageClientProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const reduceMotion = !!prefersReducedMotion;
  const coarseMobile = useCoarseMobile();
  const fadeProps = mobileFadeProps(coarseMobile);
  const safeHighlights = Array.isArray(highlights) ? highlights : [];
  const safeArchive = Array.isArray(archive) ? archive : [];
  const mid = Math.ceil(safeArchive.length / 2);
  const archiveRows = [safeArchive.slice(0, mid), safeArchive.slice(mid)];

  const setupHero = useCallback((api: StoryMotionApi) => {
    const { gsap, q, reduce } = api;
    if (reduce) return;

    const heroSection = q("[data-page-hero]")[0];
    const heading = q("[data-hero-title]")[0];
    const layers = q(".project-hero [data-hero-el]");
    const rule = q("[data-hero-rule]");

    // Flash-free, deterministic intro: opacity is 1 in BOTH the from and to
    // states (the about/contact approach), so the first SSR frame matches
    // hydration exactly — no complete → hidden → replay cycle. From-states are
    // applied synchronously by fromTo and only transform/filter ever change.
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

    // Finish off-screen in either scroll direction — no reveal left incomplete.
    if (heroSection) {
      ScrollTrigger.create({
        trigger: heroSection,
        start: "bottom top",
        once: true,
        onLeave: () => intro.progress(1),
        onEnterBack: () => intro.progress(1),
      });
    }

    // Scroll-driven beat: transform/opacity on decorative layers only, no pin
    // and no conflict with the intro's y/scaleX properties.
    if (heroSection) {
      const glow = q(".project-hero-glow");
      const drift = gsap.timeline({
        scrollTrigger: {
          trigger: heroSection,
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        },
      });
      if (glow.length) drift.to(glow, { xPercent: -6, scale: 1.06, ease: "none" }, 0);
      if (rule.length) drift.to(rule, { xPercent: 2, ease: "none" }, 0);
      if (layers.length) drift.to(layers, { yPercent: -6, ease: "none" }, 0);
    }

    // Left/right editorial scenes with the same entrance language as the
    // certificate page: media clips in from the side, text rises after it.
    q("[data-project-scene]").forEach((scene: HTMLElement) => {
      const text = scene.querySelector<HTMLElement>("[data-project-text]");
      const media = scene.querySelector<HTMLElement>("[data-project-media]");
      if (!text || !media) return;
      const reverse = scene.dataset.projectScene === "reverse";
      gsap.set([text, media], { opacity: 0 });
      gsap.timeline({
        scrollTrigger: { trigger: scene, start: "top 84%", once: true },
      })
        .fromTo(
          media,
          {
            opacity: 0,
            x: reverse ? -56 : 56,
            clipPath: reverse
              ? "inset(0% 100% 0% 0% round 18px)"
              : "inset(0% 0% 0% 100% round 18px)",
          },
          {
            opacity: 1,
            x: 0,
            clipPath: "inset(0% 0% 0% 0% round 18px)",
            duration: 1,
            ease: "power3.out",
          },
          0
        )
        .fromTo(
          text,
          { opacity: 0, y: 32 },
          { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" },
          0.14
        );
    });
    // NOTE: the archive slider is set up in its own guarded effect below so the
    // pin can be disabled (native, fully scrollable fallback) whenever the two
    // slides would not fit the pinned viewport.
  }, []);

  // Native scroll keeps ScrollTrigger's snap authoritative (no Lenis inertia
  // fighting the snap tween) — same stable arrangement as the experience reel.
  useStoryMotion(rootRef, setupHero, { lenis: false });

  /**
   * The archive is two scroll-driven slides. On every desktop viewport
   * (at least 900x600) we pin + scrub xPercent -50; row density is compacted in
   * CSS so content is never the reason to drop the horizontal scroll. Only
   * mobile, very short windows and reduced motion use the static, scrollable
   * stacked fallback.
   */
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const section = root.querySelector<HTMLElement>(".record-slider");
    const viewport = section?.querySelector<HTMLElement>(".record-slider-viewport");
    const track = section?.querySelector<HTMLElement>(".record-slider-track");
    const progress = section?.querySelector<HTMLElement>(".record-slider-progress span");
    if (!section || !viewport || !track) return;

    gsap.registerPlugin(ScrollTrigger);
    let mm: ReturnType<typeof gsap.matchMedia> | null = null;
    let cancelled = false;
    const forceNative = !!reduceMotion;

    // `forceNative` keeps the reduced-motion fallback stable across
    // matchMedia cleanups and viewport changes.
    const setMode = (mode: "pin" | "native") => {
      section.classList.toggle("record-slider-native", mode === "native");
      section.classList.toggle("record-slider-static", false);
    };

    const setup = () => {
      if (cancelled) return;
      mm?.revert();
      mm = gsap.matchMedia();

      mm.add("(min-width: 900px) and (min-height: 600px) and (pointer: fine)", () => {
        if (forceNative) {
          setMode("native");
          return () => section.classList.remove("record-slider-native");
        }
        setMode("pin");
        // Snap owns the scroll once the wheel stops: settle on either slide
        // end (0 or 1) instead of parking mid-track and cutting row titles.
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "+=100%",
            scrub: true,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            snap: {
              snapTo: (value: number) => Math.round(value),
              duration: { min: 0.35, max: 0.45 },
              delay: 0.05,
              ease: "power2.inOut",
              directional: false,
              inertia: false,
            },
          },
        });
        tl.to(track, { xPercent: -50, ease: "none" }, 0);
        if (progress) tl.fromTo(progress, { scaleX: 0 }, { scaleX: 1, ease: "none" }, 0);

        return () => {
          gsap.set(track, { clearProps: "transform" });
          if (progress) gsap.set(progress, { clearProps: "transform" });
        };
      });

      mm.add("(max-width: 899px), (max-height: 599px), (pointer: coarse)", () => {
        setMode("native");
        const updateProgress = () => {
          if (!progress) return;
          const max = viewport.scrollWidth - viewport.clientWidth;
          gsap.set(progress, { scaleX: max > 0 ? viewport.scrollLeft / max : 0 });
        };
        viewport.addEventListener("scroll", updateProgress, { passive: true });
        updateProgress();
        return () => {
          viewport.removeEventListener("scroll", updateProgress);
          section.classList.remove("record-slider-native");
          if (progress) gsap.set(progress, { clearProps: "transform" });
        };
      });
    };

    // Pin on first paint; a font-ready refresh only re-measures final metrics.
    setup();
    // ScrollTrigger refresh is coordinated by useStoryMotion's fonts.ready.

    return () => {
      cancelled = true;
      mm?.revert();
      mm = null;
      section.classList.remove("record-slider-static", "record-slider-native");
    };
  }, [reduceMotion, safeArchive.length]);

  const openProject = (project: Project) => {
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    setActiveProject(project);
  };
  const closeProject = () => {
    setActiveProject(null);
    window.setTimeout(() => lastFocusedRef.current?.focus?.(), 0);
  };

  const hasProjects = totalCount > 0;

  return (
    <div className="story-root">
      <AtmosphereCanvas />
      <div ref={rootRef} className="page-story page-offset">
        <article aria-label="Projects by Gabriel Nathanael Purba">
          {/* ===== OPENING ===== */}
          <section data-page-hero className="project-hero relative overflow-hidden">
            <div
              className="project-hero-glow pointer-events-none absolute right-[-6%] top-[2%] h-[60vh] w-[48vw] rounded-full blur-3xl opacity-70"
              aria-hidden="true"
              data-parallax="26"
              style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--accent) 16%, transparent), transparent 70%)" }}
            />
            <div className="project-hero-stage pin-stage">
              <div className="container relative flex min-h-svh flex-col justify-center py-20 sm:py-24">
                <h1
                  data-hero-title
                  data-split="words"
                  className="display vel-skew text-[clamp(3rem,9vw,8rem)] leading-[0.92] max-w-5xl"
                >
                  Work that holds up in the real world.
                </h1>
                <div data-hero-rule className="edge-rule my-8 sm:my-10" aria-hidden="true" />
                <div className="grid grid-cols-12 gap-x-8 gap-y-6 items-end max-w-4xl">
                  <p
                    data-hero-el
                    className="col-span-12 md:col-span-7 text-base sm:text-lg leading-relaxed text-[var(--foreground-muted)]"
                  >
                    A closer look at the projects I&apos;ve built, with the <span className="accent-word">full collection</span> to explore.
                  </p>
                  <div
                    data-hero-el
                    className="col-span-12 md:col-span-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[var(--foreground-muted)] md:justify-end"
                  >
                  </div>
                </div>
              </div>
            </div>
          </section>

          {hasProjects ? (
            <>
              {/* ===== FEATURED PROJECTS ===== */}
              {safeHighlights.length > 0 && (
                <section aria-label="Projects" className="pt-12 sm:pt-16 pb-10 sm:pb-16">
                  {safeHighlights.map((project, index) => {
                    const reverse = index % 2 === 1;
                    const tags = Array.isArray(project.tags) ? project.tags : [];
                    const aspectClass =
                      project.orientation === "vertical"
                        ? "aspect-[4/5] sm:aspect-[3/4]"
                        : "aspect-[16/11] sm:aspect-[16/10]";

                    return (
                      <motion.article
                        key={project.id}
                        {...fadeProps}
                        id={`highlight-${project.id}`}
                        aria-labelledby={`highlight-title-${project.id}`}
                        data-project-scene={index % 2 === 1 ? "reverse" : "normal"}
                       
                        className="container-grid scroll-mt-24 border-t border-[var(--border)] py-12 sm:py-16 lg:py-20"
                      >
                        <div className="grid grid-cols-12 gap-y-8 lg:gap-x-12 items-center">
                          <div
                            role="button"
                            tabIndex={0}
                            onClick={() => openProject(project)}
                            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openProject(project); } }}
                            aria-label={`Open details: ${project.title}`}
                            className={`col-span-12 lg:col-span-7 cursor-pointer ${reverse ? "lg:order-2" : "lg:order-1"}`}
                            data-project-media
                          >
                            <motion.div
                              whileHover={reduceMotion ? undefined : { scale: 1.02 }}
                              transition={{ duration: 0.7, ease }}
                              className={`relative overflow-hidden bg-[color-mix(in_srgb,var(--surface)_55%,transparent)] ${aspectClass}`}
                            >
                              <div data-parallax={reverse ? "20" : "-20"} className="absolute inset-[-8%]">
                                <Image
                                  src={project.image}
                                  alt={project.title}
                                  fill
                                  priority={index === 0 || isLcpProject(project)}
                                  loading={isLcpProject(project) ? "eager" : undefined}
                                  fetchPriority={isLcpProject(project) || index === 0 ? "high" : "auto"}
                                  className="object-cover"
                                  sizes="(max-width: 1024px) 100vw, 58vw"
                                />
                              </div>
                              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[color-mix(in_srgb,var(--background)_35%,transparent)] via-transparent to-transparent opacity-60" />
                            </motion.div>
                          </div>

                          <div
                            data-project-text
                            className={`col-span-12 lg:col-span-5 ${reverse ? "lg:order-1" : "lg:order-2"}`}
                          >
                            <p data-from="top" className="text-label text-[var(--foreground-faint)] mb-4">
                              {project.projectType} · {project.year}
                            </p>
                            <h2
                              id={`highlight-title-${project.id}`}
                              data-split="words"
                              data-split-scroll
                              className="display text-[clamp(2.2rem,4.4vw,3.8rem)] leading-[0.96] tracking-[-0.025em] mb-5"
                            >
                              {project.title}
                            </h2>
                            <p data-from={reverse ? "left" : "right"} className="text-[var(--foreground-muted)] text-base sm:text-lg leading-relaxed max-w-xl">
                              {shortDescription(project.description)}
                            </p>

                            {tags.length > 0 && (
                              <ul
                                data-from="bottom"
                                aria-label={`${project.title} stack and tags`}
                                className="mt-6 flex flex-wrap gap-2"
                              >
                                {tags.map((tag) => (
                                  <li key={tag} className="tag">{tag}</li>
                                ))}
                              </ul>
                            )}

                            <div data-from="bottom" className="mt-8 pt-5 border-t border-[var(--border)] flex flex-wrap items-center gap-x-6 gap-y-3">
                              {project.demoUrl && (
                                <motion.a
                                  href={project.demoUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  whileHover={reduceMotion ? undefined : { x: 4 }}
                                  className="inline-flex items-center min-h-[44px] text-sm font-semibold tracking-[0.04em] uppercase text-[var(--foreground)] hover:text-[var(--accent-strong)] transition-colors"
                                >
                                  Live demo ↗
                                </motion.a>
                              )}
                              {project.githubUrl && (
                                <motion.a
                                  href={project.githubUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  whileHover={reduceMotion ? undefined : { x: 4 }}
                                  className="inline-flex items-center min-h-[44px] text-sm font-semibold tracking-[0.04em] uppercase text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors"
                                >
                                  GitHub ↗
                                </motion.a>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.article>
                    );
                  })}
                </section>
              )}

              {/* ===== MORE PROJECTS — table-like rows, two horizontal slides ===== */}
              {safeArchive.length > 0 && (
                <section
                  className="record-slider"
                  aria-label="The archive"
                >
                  <div className="record-slider-stage">
                    <div className="container w-full">
                      <motion.div {...fadeProps} data-record-head className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-4 mb-5">
                        <h2
                          data-split="words"
                          data-split-scroll
                          className="display text-[clamp(2rem,4.4vw,3.6rem)] leading-[0.96] tracking-[-0.02em]"
                        >
                          The archive
                        </h2>
                        <p className="text-label text-[var(--foreground-faint)]">
                          {safeArchive.length} projects
                        </p>
                      </motion.div>
                      <div className="record-slider-viewport">
                        <div className="record-slider-track">
                          {archiveRows.map((slide, slideIndex) => (
                            <div className="record-slide" key={slideIndex}>
                              {slide.map((project) => {
                                const tags = Array.isArray(project.tags) ? project.tags : [];
                                const primary = project.demoUrl || project.githubUrl;
                                return (
                                  <div
                                    key={project.id}
                                    className="record-row record-row-tall"
                                    role={primary ? "link" : undefined}
                                    tabIndex={primary ? 0 : undefined}
                                    onClick={() => openProject(project)}
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter" || e.key === " ") {
                                        e.preventDefault();
                                        openProject(project);
                                      }
                                    }}
                                  >
                                    <span className="record-row-thumb">
                                      <Image
                                        src={project.image}
                                        alt=""
                                        fill
                                        loading={isLcpProject(project) ? "eager" : undefined}
                                        fetchPriority={isLcpProject(project) ? "high" : undefined}
                                        className="object-contain p-1"
                                        sizes="(max-width: 639px) 96px, 168px"
                                      />
                                    </span>
                                    <span className="record-row-main">
                                      <span className="record-row-title line-clamp-2 break-words">{project.title}</span>
                                      <span className="record-row-meta">
                                        {[project.projectType, project.year ? String(project.year) : null]
                                          .filter(Boolean)
                                          .join(" · ")}
                                      </span>
                                      {tags.length > 0 && (
                                        <ul className="record-row-tags">
                                          {tags.slice(0, 6).map((tag) => (
                                            <li key={tag}>{tag}</li>
                                          ))}
                                        </ul>
                                      )}
                                    </span>
                                    <span
                                      className="record-row-links"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      {project.demoUrl && (
                                        <a
                                          href={project.demoUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="link-inline inline-flex min-h-[44px] items-center text-sm"
                                        >
                                          Live demo ↗
                                        </a>
                                      )}
                                      {project.githubUrl && (
                                        <a
                                          href={project.githubUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="link-inline inline-flex min-h-[44px] items-center text-sm"
                                        >
                                          GitHub ↗
                                        </a>
                                      )}
                                      {primary && (
                                        <span className="record-row-arrow" aria-hidden="true">↗</span>
                                      )}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div data-record-progress className="record-slider-progress" aria-hidden="true"><span /></div>
                      <p className="record-swipe-hint" aria-hidden="true">Swipe for more →</p>
                    </div>
                  </div>
                </section>
              )}
            </>
          ) : null}


                    <PageFlowFooter currentHref="/project" />
        </article>
      </div>
      <AnimatePresence>
        {activeProject ? (
          <ProjectModal
            project={activeProject}
            onClose={closeProject}
            dialogRef={dialogRef}
            closeRef={closeRef}
            reduce={reduceMotion}
          />
        ) : null}
      </AnimatePresence>
    </div>
  );
}
