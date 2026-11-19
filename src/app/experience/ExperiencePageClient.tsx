"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, AnimatePresence } from "framer-motion";
import type { Experience } from "@/lib/contentful/types";

gsap.registerPlugin(ScrollTrigger);

interface Props {
  experiences: Experience[];
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "Present";
  const [year, month] = dateStr.split("-");
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const m = month ? parseInt(month, 10) - 1 : -1;
  return `${m >= 0 ? names[m] : ""} ${year}`.trim();
}

function DetailsPanel({ exp, isOpen, onToggle }: { exp: Experience; isOpen: boolean; onToggle: () => void }) {
  const hasContent =
    Boolean(exp.description) ||
    (exp.responsibilities?.length ?? 0) > 0 ||
    (exp.technologies?.length ?? 0) > 0 ||
    (exp.projectWebsite?.length ?? 0) > 0;

  return (
    <div className="min-w-0">
      <button
        type="button"
        onClick={onToggle}
        className="inline-flex min-h-[44px] items-center gap-2 py-2 text-sm text-[var(--foreground-muted)] hover:text-[var(--accent-strong)] transition-colors"
        aria-expanded={isOpen}
      >
        <span>Details</span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="pt-4 flex flex-col gap-5">
              {exp.description && (
                <p className="text-[var(--foreground-muted)] leading-relaxed max-w-3xl">{exp.description}</p>
              )}

              {exp.responsibilities && exp.responsibilities.length > 0 && (
                <ul className="space-y-2.5 max-w-3xl">
                  {exp.responsibilities.map((r, ri) => (
                    <li
                      key={ri}
                      className="flex items-start gap-3 text-sm sm:text-[0.95rem] text-[var(--foreground-muted)] leading-relaxed"
                    >
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[var(--accent)] shrink-0" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              )}

              {exp.technologies && exp.technologies.length > 0 && (
                <div className="flex flex-wrap gap-x-2.5 gap-y-1.5 text-[0.78rem] text-[var(--foreground-faint)]">
                  {exp.technologies.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
              )}

              {exp.projectWebsite && exp.projectWebsite.length > 0 && (
                <div className="pt-2 border-t border-[var(--border)]">
                  <p className="text-label text-[var(--foreground-faint)] mb-2.5">Related projects</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-2">
                    {exp.projectWebsite.map((pw) => (
                      <a
                        key={pw.url}
                        href={pw.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm text-[var(--foreground-muted)] hover:text-[var(--accent-strong)] underline-offset-4 hover:underline transition-colors"
                      >
                        {pw.title} <span aria-hidden="true">↗</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {!hasContent && <p className="text-sm text-[var(--foreground-faint)]">No additional details.</p>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function ExperiencePageClient({ experiences }: Props) {
  const pageRef = useRef<HTMLDivElement>(null);
  const pinWrapRef = useRef<HTMLDivElement>(null);
  const trackViewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [active, setActive] = useState(0);

  const toggleDetails = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !(prev[id] !== false) }));
  };

  useEffect(() => {
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(pageRef);
      gsap.fromTo(
        q(".exp-reveal"),
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: "power3.out" }
      );
    }, pageRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!experiences.length) return;
    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const pinWrap = pinWrapRef.current;
      const viewport = trackViewportRef.current;
      const track = trackRef.current;
      if (!pinWrap || !viewport || !track) return;

      const getDistance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);

      const tween = gsap.to(track, {
        x: () => -getDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: pinWrap,
          start: "top top",
          end: () => `+=${getDistance() || window.innerHeight}`,
          scrub: 0.6,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (experiences.length <= 1) {
              setActive(0);
              return;
            }
            const idx = Math.min(experiences.length - 1, Math.round(self.progress * (experiences.length - 1)));
            setActive(idx);
          },
        },
      });

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    });

    mm.add("(max-width: 1023px)", () => {
      const items = pageRef.current?.querySelectorAll(".exp-mobile-item");
      if (!items?.length) return;
      const tween = gsap.fromTo(
        items,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: { trigger: items[0], start: "top 85%", once: true },
        }
      );
      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    });

    return () => mm.revert();
  }, [experiences]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t);
    };
  }, [expanded, experiences]);

  const progress = experiences.length > 1 ? active / (experiences.length - 1) : 1;

  return (
    <div ref={pageRef} className="page-offset">
      <section className="container-grid pt-8 pb-8 sm:pt-12 sm:pb-10">
        <div className="grid grid-cols-12 gap-6 items-end border-b border-[var(--border)] pb-8 sm:pb-10">
          <div className="col-span-12 lg:col-span-8">
            <h1 className="exp-reveal display text-[clamp(2.8rem,7vw,6rem)] leading-[0.96]">
              Work <span className="text-[var(--accent-strong)]">history</span>
            </h1>
          </div>
          <p className="exp-reveal col-span-12 lg:col-span-4 text-[var(--foreground-muted)] text-lg leading-relaxed lg:pb-1">
            {experiences.length} role{experiences.length === 1 ? "" : "s"} across teams, products, and freelance work.
          </p>
        </div>
      </section>

      {experiences.length === 0 ? (
        <section className="container-grid pb-16 sm:pb-24">
          <div className="py-20 text-center border-t border-b border-[var(--border)]">
            <p className="text-[var(--foreground-muted)]">No experience entries to show yet.</p>
          </div>
        </section>
      ) : (
        <>
          {/* Desktop: pinned horizontal scrub timeline */}
          <section ref={pinWrapRef} className="hidden lg:block relative">
            <div className="h-[100svh] flex flex-col overflow-hidden">
              <div className="shrink-0 px-[var(--gutter)] pt-3 pb-2 flex items-center justify-between gap-4">
                <span className="text-label text-[var(--foreground-faint)]">Timeline</span>
                <span className="text-label text-[var(--foreground-muted)]">
                  <span className="text-[var(--accent-strong)]">{String(active + 1).padStart(2, "0")}</span>
                  <span className="text-[var(--foreground-faint)]"> / {String(experiences.length).padStart(2, "0")}</span>
                </span>
              </div>

              <div ref={trackViewportRef} className="flex-1 min-h-0 overflow-hidden">
                <div ref={trackRef} className="flex h-full will-change-transform">
                  {experiences.map((exp, i) => (
                    <article
                      key={exp.id}
                      className="exp-station shrink-0 w-full h-full px-[var(--gutter)] py-4 lg:py-6 flex"
                      aria-label={`${exp.company}, ${exp.position}`}
                    >
                      <div className="w-full max-w-6xl mx-auto grid grid-cols-12 gap-8 lg:gap-12 h-full min-h-0">
                        <div className="col-span-12 lg:col-span-5 flex flex-col justify-center min-h-0">
                          <div className="mb-4">
                            <span
                              className="display text-[clamp(3.2rem,8vw,6.5rem)] leading-none text-[color-mix(in_srgb,var(--foreground)_9%,transparent)] select-none"
                              aria-hidden="true"
                            >
                              {String(i + 1).padStart(2, "0")}
                            </span>
                          </div>

                          <p className="text-[clamp(1rem,1.6vw,1.2rem)] font-medium tracking-[-0.01em] text-[var(--foreground)] mb-1.5">
                            {formatDate(exp.startDate)} — {formatDate(exp.endDate)}
                          </p>
                          <p className="text-sm text-[var(--foreground-muted)] mb-6 inline-flex flex-wrap items-center gap-x-2 gap-y-1">
                            {exp.iscurrent && <span className="text-[var(--accent-strong)] font-medium">Current</span>}
                            {exp.iscurrent && <span aria-hidden="true">·</span>}
                            <span>{exp.employmentType}</span>
                            {exp.location ? <><span aria-hidden="true">·</span><span>{exp.location}</span></> : null}
                          </p>

                          {exp.website ? (
                            <a
                              href={exp.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group inline-flex items-baseline gap-2 mb-2 no-underline w-fit max-w-full"
                            >
                              <span className="display text-[clamp(2rem,4.4vw,4rem)] leading-[0.94] text-[var(--foreground)] group-hover:text-[var(--accent-strong)] transition-colors break-words">
                                {exp.company}
                              </span>
                              <span className="text-[var(--foreground-faint)] group-hover:text-[var(--accent)] transition-colors shrink-0">↗</span>
                            </a>
                          ) : (
                            <span className="display text-[clamp(2rem,4.4vw,4rem)] leading-[0.94] text-[var(--foreground)] mb-2 break-words">
                              {exp.company}
                            </span>
                          )}
                          <p className="text-[clamp(1.05rem,1.4vw,1.3rem)] text-[var(--foreground)]">{exp.position}</p>
                        </div>

                        <div className="col-span-12 lg:col-span-7 flex flex-col justify-center min-h-0 border-t lg:border-t-0 lg:border-l border-[var(--border)] pt-5 lg:pt-0 lg:pl-10">
                          <div className="min-h-0 overflow-y-auto pr-1 pb-2 [scrollbar-width:thin]">
                            <DetailsPanel exp={exp} isOpen={expanded[exp.id] !== false} onToggle={() => toggleDetails(exp.id)} />
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              <div className="shrink-0 px-[var(--gutter)] pb-5 pt-3">
                <div className="mb-2 flex justify-between gap-4 text-[0.7rem] text-[var(--foreground-faint)]">
                  <span className="min-w-0 truncate">{formatDate(experiences[0]?.startDate ?? null)}</span>
                  <span className="min-w-0 truncate text-right">{formatDate(experiences[experiences.length - 1]?.endDate ?? experiences[experiences.length - 1]?.startDate ?? null)}</span>
                </div>
                <div className="relative h-[3px] rounded-full bg-[color-mix(in_srgb,var(--foreground)_12%,transparent)]">
                  <div
                    className="absolute left-0 top-0 h-full rounded-full bg-[var(--accent)]"
                    style={{ width: `${progress * 100}%` }}
                  />
                  <div className="absolute inset-0 flex items-center justify-between">
                    {experiences.map((exp, i) => (
                      <span key={exp.id} className="relative flex items-center justify-center">
                        <span
                          className={`block rounded-full transition-colors duration-200 ${
                            i === active
                              ? "h-2.5 w-2.5 bg-[var(--accent)] shadow-[0_0_0_4px_var(--accent-glow)]"
                              : i < active
                                ? "h-1.5 w-1.5 bg-[var(--accent-strong)]"
                                : "h-1.5 w-1.5 bg-[var(--foreground-faint)]"
                          }`}
                        />
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Mobile & tablet: stacked fallback (no vertical line) */}
          <section className="lg:hidden container-grid pb-16 sm:pb-24">
            <div className="flex flex-col">
              {experiences.map((exp, i) => (
                <article key={exp.id} className="exp-mobile-item border-b border-[var(--border)] py-8 first:pt-0 last:border-b-0">
                  <div className="mb-3">
                    <span className="text-label text-[var(--foreground-faint)]">{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <p className="text-sm font-medium text-[var(--foreground)] mb-1">
                    {formatDate(exp.startDate)} — {formatDate(exp.endDate)}
                  </p>
                  <p className="text-xs text-[var(--foreground-muted)] mb-4 inline-flex flex-wrap items-center gap-x-2 gap-y-1">
                    {exp.iscurrent && <span className="text-[var(--accent-strong)] font-medium">Current</span>}
                    {exp.iscurrent && <span aria-hidden="true">·</span>}
                    <span>{exp.employmentType}</span>
                    {exp.location ? <><span aria-hidden="true">·</span><span>{exp.location}</span></> : null}
                  </p>
                  {exp.website ? (
                    <a
                      href={exp.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex max-w-full items-baseline gap-2 mb-1 no-underline"
                    >
                      <h2 className="display text-[clamp(1.6rem,7vw,2.2rem)] leading-[0.96] text-[var(--foreground)] group-hover:text-[var(--accent-strong)] transition-colors break-words">
                        {exp.company}
                      </h2>
                      <span className="text-[var(--foreground-faint)] group-hover:text-[var(--accent)] transition-colors shrink-0">↗</span>
                    </a>
                  ) : (
                    <h2 className="display text-[clamp(1.6rem,7vw,2.2rem)] leading-[0.96] text-[var(--foreground)] mb-1 break-words">
                      {exp.company}
                    </h2>
                  )}
                  <p className="text-[var(--foreground)] break-words">{exp.position}</p>
                  <div className="mt-3">
                    <DetailsPanel exp={exp} isOpen={expanded[exp.id] !== false} onToggle={() => toggleDetails(exp.id)} />
                  </div>
                </article>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
