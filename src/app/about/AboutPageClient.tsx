"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePrefersReducedMotion } from "@/components/motion/usePrefersReducedMotion";
import { mobileFadeProps, useCoarseMobile } from "@/components/motion/useCoarseMobile";
import type { Experience } from "@/lib/contentful/types";
import { TechStack } from "@/components/sections/TechStack";
import { PageFlowFooter } from "@/components/layout/PageFlowFooter";
import { AtmosphereCanvas } from "@/components/motion/AtmosphereCanvas";
import {
  useStoryMotion,
  type StoryMotionApi,
} from "@/components/motion/useStoryMotion";

interface Props {
  photo: string | null;
  resume: string | null;
  currentJobs: Experience[];
}

const values = [
  {
    title: "Learn by building",
    body: "The best way to understand something is to build it. Real projects teach what tutorials can't.",
  },
  {
    title: "Code is communication",
    body: "Clean, readable code is a form of respect — for the next developer, for future-you, and for the product.",
  },
  {
    title: "Ship, then iterate",
    body: "Perfectionism is a trap. I prefer working software in front of real users over a flawless spec in a drawer.",
  },
  {
    title: "Full stack means ownership",
    body: "Knowing both ends of the stack means I understand the system as a whole — fewer assumptions, better decisions.",
  },
];

const ease = [0.16, 1, 0.3, 1] as const;

function formatPeriod(job: Experience): string {
  const parse = (value: string | null | undefined) => {
    if (!value) return null;
    const [year, month] = value.split("-");
    if (!year) return null;
    const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const idx = month ? parseInt(month, 10) - 1 : -1;
    return idx >= 0 && idx < 12 ? `${names[idx]} ${year}` : year;
  };
  const start = parse(job.startDate);
  const end = job.iscurrent ? "Present" : parse(job.endDate);
  if (start && end) return `${start} — ${end}`;
  return start || end || "";
}

export function AboutPageClient({ photo, resume, currentJobs }: Props) {
  const pageRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const reduceMotion = !!prefersReducedMotion;
  const [openPrinciple, setOpenPrinciple] = useState<number | null>(0);
  // Hover-only micro-translations must not fire on touch: a tap emulates hover
  // on many mobile browsers and the 8px shift can push a full-width row past
  // its container. Gate them behind a real fine pointer.
  const [finePointer, setFinePointer] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFinePointer(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  const canHover = finePointer && !reduceMotion;
  const coarseMobile = useCoarseMobile();
  const fadeProps = mobileFadeProps(coarseMobile);

  const setupHero = useCallback((api: StoryMotionApi) => {
    const { gsap, q, reduce } = api;
    const hero = q("[data-page-hero]")[0];
    if (!hero || reduce) return;

    const heading = q("[data-hero-title]")[0];
    const layers = q(".about-hero [data-hero-el]");
    const rule = q("[data-hero-rule]");
    const plates = q(".portrait-plate");
    const driftCopy = q(".about-hero [data-hero-el]:not(figure)");

    // Deterministic, flash-free intro. Opacity stays 1 in BOTH the from and
    // to states, so what SSR paints is exactly what hydration starts from —
    // no "visible → hidden → replay" flash and no `.from()` end-value capture
    // (the old bug that left the status/CTA stuck at 0). From-states are set
    // synchronously by the explicit `fromTo` calls. Calm ~0.9–1.0s durations
    // with a gentle stagger keep the reveal unrushed (the old 0.6–0.65s beats
    // settled in <400ms and felt snappy). Only transform/filter move — never
    // content visibility.
    const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
    if (heading) {
      intro.fromTo(heading,
        { opacity: 1, y: 18, filter: "blur(6px)" },
        { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.95 }, 0);
    }
    if (layers.length) {
      intro.fromTo(layers,
        { opacity: 1, y: 14 },
        { opacity: 1, y: 0, stagger: 0.1, duration: 0.9 }, 0.08);
    }
    if (plates.length) {
      intro.fromTo(plates,
        { opacity: 1, y: 22 },
        { opacity: 1, y: 0, stagger: 0.1, duration: 1.0 }, 0.06);
    }

    // If the hero leaves the viewport mid-intro, jump straight to the end so
    // no reveal finishes off-screen. No pin: scroll stays smooth.
    ScrollTrigger.create({
      trigger: hero,
      start: "bottom top",
      once: true,
      onLeave: () => intro.progress(1),
      onEnterBack: () => intro.progress(1),
    });

    // Gentle scroll-driven beat across the hero's natural scroll range.
    // yPercent/xPercent only — never touches the intro's opacity/y props.
    const drift = gsap.timeline({
      scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 },
    });
    if (rule.length) drift.to(rule, { xPercent: 3, ease: "none" }, 0);
    if (plates.length) drift.to(plates, { yPercent: -8, ease: "none" }, 0);
    if (driftCopy.length) drift.to(driftCopy, { yPercent: -6, ease: "none" }, 0);
  }, []);

  useStoryMotion(pageRef, setupHero);

  const fallbackPhoto =
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=900&q=80";

  return (
    <div className="story-root">
      <AtmosphereCanvas />
      <div ref={pageRef} className="page-story page-offset">
        <article aria-label="About Gabriel Nathanael Purba">
          {/* Identity hero */}
          <section data-page-hero className="about-hero relative overflow-hidden">
            <div className="about-hero-stage pin-stage">
              <div className="container relative flex min-h-svh flex-col justify-center py-20 sm:py-24">
                <div className="grid grid-cols-12 gap-8 lg:gap-12 items-center">
                  <div className="col-span-12 lg:col-span-7">
                    <h1
                      data-hero-title
                      data-split="words"
                      className="display vel-skew text-[clamp(2.8rem,8.4vw,7.4rem)] leading-[0.93] max-w-4xl"
                    >
                      About me.
                    </h1>
                    <div data-hero-rule className="edge-rule my-7 sm:my-9" aria-hidden="true" />
                    <p
                      data-hero-el
                      className="max-w-xl text-base sm:text-lg leading-relaxed text-[var(--foreground-muted)]"
                    >
                      I&apos;m Gabriel Nathanael Purba — a software engineer focused on building
                      clear, reliable digital products end to end.
                    </p>
                    <div data-hero-el className="mt-7 inline-flex items-center gap-2.5">
                      <span className="relative flex h-2 w-2" aria-hidden="true">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--accent)] opacity-45" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--accent)]" />
                      </span>
                      <span className="text-sm text-[var(--foreground-muted)]">Open to opportunities</span>
                    </div>
                    <div data-hero-el className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
                      <Link href="/experience" className="explore-link">
                        See my experience <span className="explore-arrow" aria-hidden="true">↗</span>
                      </Link>
                    </div>
                  </div>

                  <div className="col-span-12 lg:col-span-5">
                    <figure data-hero-el className="about-hero-portrait relative">
                      <div className="relative">
                        <div
                          className="portrait-plate portrait-plate-back absolute -left-4 -top-4 h-full w-full border border-[var(--border-strong)] sm:-left-5 sm:-top-5"
                          aria-hidden="true"
                        />
                        <div className="portrait-plate portrait-plate-main relative aspect-[4/5] overflow-hidden bg-[var(--surface)] sm:aspect-[3/4] lg:aspect-[4/5]">
                          <motion.div
                            className="absolute inset-0"
                            whileHover={canHover ? { scale: 1.06 } : undefined}
                            transition={{ duration: 0.9, ease }}
                          >
                            <Image
                              src={photo ?? fallbackPhoto}
                              alt="Portrait of Gabriel Nathanael Purba"
                              fill
                              priority
                              sizes="(max-width: 1024px) 100vw, 40vw"
                              className="object-cover object-top"
                            />
                          </motion.div>
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[color-mix(in_srgb,var(--background)_50%,transparent)] via-transparent to-transparent" />
                        </div>
                      </div>
                      <figcaption className="mt-5 flex items-center justify-between gap-4 text-sm text-[var(--foreground-muted)]">
                        <span>Gabriel Nathanael Purba</span>
                        <span className="font-mono text-xs tracking-[0.1em] uppercase text-[var(--foreground-faint)]">
                          Software Engineer
                        </span>
                      </figcaption>
                    </figure>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Introduction */}
          <motion.section {...fadeProps} className="about-intro-stage container-grid" aria-labelledby="portrait-heading">
            <div className="grid grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="col-span-12 lg:col-span-4">
                <h2
                  id="portrait-heading"
                  data-split="words"
                  data-split-scroll
                  className="display text-[clamp(1.75rem,4vw,3.2rem)] leading-[1.02] max-w-md"
                >
                  A builder at the intersection of product, interface, and system.
                </h2>
                <div className="fx-line mt-6 max-w-xs" />
              </div>

              <div className="col-span-12 lg:col-span-8 flex flex-col gap-3 sm:gap-6">
                <p data-from="right" className="text-base sm:text-xl leading-relaxed text-[var(--foreground)] max-w-2xl">
                  I&apos;m a Software Engineer with{" "}
                  <span className="text-[var(--accent-strong)]">1+ year</span>{" "}
                  of experience building software and digital products, and a Computer
                  Science graduate from Universitas Pendidikan Ganesha with a GPA of <span className="text-[var(--accent-strong)]">3.89</span>.
                </p>
                <p data-from="right" className="text-base sm:text-lg leading-relaxed text-[var(--foreground-muted)] max-w-2xl">
                  I work across the stack using{" "}
                  <span className="text-[var(--foreground)] font-medium">Next.js</span>{" "}
                  and{" "}
                  <span className="text-[var(--foreground)] font-medium">Laravel</span>{" "}
                  as my primary frameworks — from database design and APIs to building
                  modern, performant interfaces. I enjoy owning the entire flow of a
                  feature, end to end.
                </p>
                <p data-from="right" className="text-base sm:text-lg leading-relaxed text-[var(--foreground-muted)] max-w-2xl">
                  I also integrate{" "}
                  <span className="text-[var(--foreground)] font-medium">AI</span> into
                  applications, and outside of work I explore cloud and DevOps
                  fundamentals through hands-on projects with AWS and GCP.
                </p>

                {currentJobs.length > 0 && (
                  <section aria-labelledby="now-heading" className="mt-4 sm:mt-6 border-t border-[var(--border)] pt-5 sm:pt-7">
                    <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 mb-5">
                      <p id="now-heading" className="kicker">Now</p>
                    </div>
                    <ul className="flex flex-col">
                      {currentJobs.map((job) => (
                        <motion.li
                          key={job.id}
                          data-from="bottom"
                          data-start="top 90%"
                          data-end="top 55%"
                          whileHover={canHover ? { x: 8 } : undefined}
                          transition={{ duration: 0.35 }}
                          className="grid grid-cols-12 gap-x-4 gap-y-1 py-3 sm:py-4 border-b border-[var(--border)] first:pt-0 last:border-b-0 last:pb-0"
                        >
                          <p className="col-span-12 sm:col-span-4 text-sm text-[var(--foreground-muted)] sm:pt-0.5">
                            {formatPeriod(job)}
                          </p>
                          <div className="col-span-12 sm:col-span-8">
                            <p className="text-base sm:text-lg font-medium tracking-[-0.01em] text-[var(--foreground)] break-words">
                              {job.position}
                              <span className="text-[var(--foreground-muted)] font-normal"> at </span>
                              {job.company}
                            </p>
                            {(job.location || job.employmentType) && (
                              <p className="text-sm text-[var(--foreground-muted)] mt-1">
                                {[job.employmentType, job.location].filter(Boolean).join(" · ")}
                              </p>
                            )}
                            {job.website ? (
                              <a
                                href={job.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="explore-link mt-2"
                              >
                                Company site <span className="explore-arrow" aria-hidden="true">↗</span>
                              </a>
                            ) : null}
                          </div>
                        </motion.li>
                      ))}
                    </ul>
                  </section>
                )}

                {resume && (
                  <div data-from="bottom" className="pt-1 sm:pt-2">
                    <a
                      href={resume}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-inline inline-flex items-center min-h-[44px]"
                    >
                      View resume ↗
                    </a>
                  </div>
                )}
              </div>
            </div>
          </motion.section>

          {/* Approach */}
          <motion.section {...fadeProps} className="relative overflow-hidden border-y border-[var(--border)] py-20 sm:py-28" aria-label="My approach">
            <div
              className="pointer-events-none absolute -left-[8%] top-[-10%] h-[42vh] w-[42vw] rounded-full blur-3xl opacity-70"
              aria-hidden="true"
              data-parallax="26"
              style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--warm) 13%, transparent), transparent 70%)" }}
            />
            <div className="container-grid relative">
              <p
                data-split="words"
                data-split-scroll
                className="pull-statement text-[clamp(2rem,5.4vw,4.6rem)] max-w-5xl"
              >
                Build it, understand it, make it simpler.
              </p>
              <div className="edge-rule mt-9 max-w-sm" />
            </div>
          </motion.section>

          {/* ===== TOOLS ===== */}
          <div className="pt-14 sm:pt-16" aria-label="Tools and stack">
            <TechStack variant="about" />
          </div>

          {/* Principles — opt-in presentation slide: the heading, copy and all
              principle rows reveal together on one shared scroll band while the
              section enters. The full viewport is the STOP; no pin, so scroll
              stays smooth and sections below keep their own animation. */}
          <motion.section
            {...fadeProps}
            className="container-grid py-10 sm:py-14"
            aria-labelledby="philosophy-heading"
          >
            <div className="w-full">
              <div className="grid grid-cols-12 gap-6 mb-7 items-end">
                <div className="col-span-12 lg:col-span-6">
                  <p data-from="left" className="kicker mb-3">Principles</p>
                  <h2
                    id="philosophy-heading"
                    data-split="words"
                    data-split-scroll
                    className="display text-[clamp(2rem,4vw,3.2rem)] leading-[1.02]"
                  >
                    How I think about work
                  </h2>
                </div>
                <p
                  data-from="right"
                  className="col-span-12 lg:col-span-6 text-[var(--foreground-muted)] text-base sm:text-lg leading-relaxed max-w-2xl lg:justify-self-end"
                >
                  How I learn, build, and ship. Simple habits, sharpened by{" "}
                  <span className="accent-word">real projects</span>.
                </p>
              </div>

              <div className="border-t border-[var(--border)]">
                {values.map((v, i) => {
                  const open = openPrinciple === i;
                  return (
                    <motion.div
                      key={v.title}
                      data-from={i % 2 === 0 ? "left" : "right"}
                      className="border-b border-[var(--border)]"
                    >
                      <motion.button
                        type="button"
                        onClick={() => setOpenPrinciple(open ? null : i)}
                        aria-expanded={open}
                        aria-controls={`principle-${i}`}
                        whileHover={canHover ? { x: 8 } : undefined}
                        transition={{ duration: 0.35 }}
                        className="grid grid-cols-12 gap-4 sm:gap-8 w-full min-w-0 text-left py-5 sm:py-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                      >
                        <span className="col-span-12 flex items-start justify-between gap-4">
                          <span className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[var(--foreground)]">
                            {v.title}
                          </span>
                          <motion.span
                            aria-hidden="true"
                            initial={false}
                            animate={{ rotate: open ? 45 : 0 }}
                            transition={{ duration: 0.5, ease }}
                            className="mt-1 inline-block text-xl text-[var(--foreground-faint)]"
                          >
                            +
                          </motion.span>
                        </span>
                      </motion.button>
                      <AnimatePresence initial={false}>
                        {open ? (
                          <motion.div
                            key="body"
                            id={`principle-${i}`}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.55, ease }}
                            className="overflow-hidden"
                          >
                            <div className="grid grid-cols-12 gap-4 sm:gap-8 pb-7">
                              <p className="col-span-12 min-w-0 text-[var(--foreground-muted)] leading-relaxed max-w-3xl text-base sm:text-lg break-words">
                                {v.body}
                              </p>
                            </div>
                          </motion.div>
                        ) : null}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.section>


                    <PageFlowFooter currentHref="/about" />
        </article>
      </div>
    </div>
  );
}
