"use client";

import { useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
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

export function ProjectPageClient({
  highlights = [],
  archive = [],
  totalCount = 0,
}: ProjectPageClientProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const reduceMotion = !!prefersReducedMotion;
  const safeHighlights = Array.isArray(highlights) ? highlights : [];
  const safeArchive = Array.isArray(archive) ? archive : [];
  const mid = Math.ceil(safeArchive.length / 2);
  const archiveRows = [safeArchive.slice(0, mid), safeArchive.slice(mid)];

  const setupHero = useCallback((api: StoryMotionApi) => {
    const { gsap, q, reduce, simplify } = api;
    if (reduce) return;

    // Short, non-scrub entrance so the opening is readable on load.
    const words = q("[data-hero-title] .word");
    const layers = q(".project-hero [data-hero-el]");
    const rule = q("[data-hero-rule]");
    const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
    if (words.length) {
      intro.from(words, {
        yPercent: 118, opacity: 0, filter: "blur(12px)",
        stagger: 0.012, duration: 0.8,
      }, 0);
    }
    if (layers.length) intro.from(layers, { y: 28, opacity: 0, stagger: 0.07, duration: 0.7 }, 0.08);
    if (rule.length) {
      intro.fromTo(rule, { scaleX: 0, transformOrigin: "left center" }, { scaleX: 1, duration: 0.8 }, 0.12);
    }

    // Deliberately obvious image entrances: clip reveal + scale + lift.
    q("[data-highlight-media]").forEach((media: HTMLElement) => {
      const img = media.querySelector("img");
      gsap.fromTo(
        media,
        { opacity: 0, y: 64, clipPath: "inset(16% 16% 16% 16% round 20px)" },
        {
          opacity: 1,
          y: 0,
          clipPath: "inset(0% 0% 0% 0% round 20px)",
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: { trigger: media, start: "top 88%", once: true },
        }
      );
      if (img) {
        gsap.fromTo(
          img,
          { scale: 1.18 },
          {
            scale: 1,
            duration: 1.2,
            ease: "power3.out",
            scrollTrigger: { trigger: media, start: "top 88%", once: true },
          }
        );
      }
    });

    // The archive is two slides: scrolling moves horizontally to the next.
    const slider = q(".record-slider")[0] as HTMLElement | undefined;
    const track = q(".record-slider-track")[0] as HTMLElement | undefined;
    const progress = q(".record-slider-progress span")[0] as HTMLElement | undefined;
    if (slider && track) {
      const slideTl = gsap.timeline({
        scrollTrigger: {
          trigger: slider,
          start: "top top",
          end: "+=100%",
          scrub: simplify ? 0.2 : 0.8,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      slideTl.to(track, { xPercent: -50, ease: "none" }, 0);
      if (progress) slideTl.fromTo(progress, { scaleX: 0 }, { scaleX: 1, ease: "none" }, 0);
    }
  }, []);

  useStoryMotion(rootRef, setupHero);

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
                    A few featured projects first, followed by everything else I&apos;ve built.
                  </p>
                  <div
                    data-hero-el
                    className="col-span-12 md:col-span-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[var(--foreground-muted)] md:justify-end"
                  >
                    <span>{safeHighlights.length} highlights</span>
                    <span className="tabular-nums">{totalCount} projects total</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {hasProjects ? (
            <>
              {/* ===== FEATURED PROJECTS ===== */}
              {safeHighlights.length > 0 && (
                <section aria-label="Featured projects" className="pt-12 sm:pt-16 pb-10 sm:pb-16">
                  {safeHighlights.map((project, index) => {
                    const reverse = index % 2 === 1;
                    const tags = Array.isArray(project.tags) ? project.tags : [];
                    const aspectClass =
                      project.orientation === "vertical"
                        ? "aspect-[4/5] sm:aspect-[3/4]"
                        : "aspect-[16/11] sm:aspect-[16/10]";

                    return (
                      <article
                        key={project.id}
                        id={`highlight-${project.id}`}
                        aria-labelledby={`highlight-title-${project.id}`}
                        className="container-grid scroll-mt-24 border-t border-[var(--border)] py-12 sm:py-16 lg:py-20"
                      >
                        <div className="grid grid-cols-12 gap-y-8 lg:gap-x-12 items-center">
                          <div
                            className={`col-span-12 lg:col-span-7 ${reverse ? "lg:order-2" : "lg:order-1"}`}
                            data-highlight-media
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
                                  priority={index === 0}
                                  fetchPriority={index === 0 ? "high" : "auto"}
                                  className="object-cover"
                                  sizes="(max-width: 1024px) 100vw, 58vw"
                                />
                              </div>
                              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[color-mix(in_srgb,var(--background)_35%,transparent)] via-transparent to-transparent opacity-60" />
                            </motion.div>
                          </div>

                          <div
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
                              {project.description}
                            </p>

                            {tags.length > 0 && (
                              <ul
                                aria-label={`${project.title} stack and tags`}
                                data-from="bottom"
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
                      </article>
                    );
                  })}
                </section>
              )}

              {/* ===== MORE PROJECTS — table-like rows, two horizontal slides ===== */}
              {safeArchive.length > 0 && (
                <section
                  className={`record-slider${reduceMotion ? " record-slider-static" : ""}`}
                  aria-label="More projects"
                >
                  <div className="record-slider-stage">
                    <div className="container w-full">
                      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-4 mb-5">
                        <h2
                          data-split="words"
                          data-split-scroll
                          className="display text-[clamp(2rem,4.4vw,3.6rem)] leading-[0.96] tracking-[-0.02em]"
                        >
                          More projects
                        </h2>
                        <p className="text-label text-[var(--foreground-faint)]">
                          {safeArchive.length} projects
                        </p>
                      </div>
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
                                    onClick={() => {
                                      if (primary) window.open(primary, "_blank", "noopener,noreferrer");
                                    }}
                                    onKeyDown={(e) => {
                                      if (primary && (e.key === "Enter" || e.key === " ")) {
                                        e.preventDefault();
                                        window.open(primary, "_blank", "noopener,noreferrer");
                                      }
                                    }}
                                  >
                                    <span className="record-row-thumb">
                                      <Image
                                        src={project.image}
                                        alt=""
                                        fill
                                        className="object-contain p-1"
                                        sizes="(max-width: 768px) 20vw, 12vw"
                                      />
                                    </span>
                                    <span className="record-row-main">
                                      <span className="record-row-title">{project.title}</span>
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
                                          className="link-inline text-sm"
                                        >
                                          Live demo ↗
                                        </a>
                                      )}
                                      {project.githubUrl && (
                                        <a
                                          href={project.githubUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="link-inline text-sm"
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
                      <div className="record-slider-progress" aria-hidden="true"><span /></div>
                    </div>
                  </div>
                </section>
              )}
            </>
          ) : null}


                    <section className="container-grid pb-6" aria-label="Next steps">
            <div className="grid grid-cols-12 gap-6 items-end border-t border-[var(--border)] pt-9">
              <div className="col-span-12 lg:col-span-8">
                <p className="pull-statement text-[clamp(1.6rem,3.2vw,2.8rem)] max-w-3xl">
                  What I learned along the way is here too.
                </p>
              </div>
              <div className="col-span-12 lg:col-span-4 flex flex-wrap gap-x-6 gap-y-2 lg:justify-end">
                <Link href="/certificates" className="explore-link">
                  See certificates <span className="explore-arrow" aria-hidden="true">↗</span>
                </Link>
                <Link href="/experience" className="explore-link">
                  See my experience <span className="explore-arrow" aria-hidden="true">↗</span>
                </Link>
              </div>
            </div>
          </section>

<PageFlowFooter currentHref="/project" />
        </article>
      </div>
    </div>
  );
}
