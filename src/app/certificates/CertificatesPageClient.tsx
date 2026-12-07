"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/components/motion/usePrefersReducedMotion";
import { mobileFadeProps, useCoarseMobile } from "@/components/motion/useCoarseMobile";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PageFlowFooter } from "@/components/layout/PageFlowFooter";
import { AtmosphereCanvas } from "@/components/motion/AtmosphereCanvas";
import {
  useStoryMotion,
  type StoryMotionApi,
} from "@/components/motion/useStoryMotion";
import type { Certificate } from "@/lib/contentful/types";

interface Props {
  certificates: Certificate[];
}

const easeOut: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function CertificatesPageClient({ certificates }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const [activeCert, setActiveCert] = useState<Certificate | null>(null);
  const reduceMotion = usePrefersReducedMotion() ?? false;
  const coarseMobile = useCoarseMobile();
  const fadeProps = mobileFadeProps(coarseMobile);

  const { proof, ledger } = useMemo(() => {
    const highlighted = certificates.filter((c) => c.highlight);
    if (highlighted.length > 0) {
      return {
        proof: highlighted,
        ledger: certificates.filter((c) => !c.highlight),
      };
    }
    const fallbackCount = certificates.length > 4 ? 4 : certificates.length;
    return {
      proof: certificates.slice(0, fallbackCount),
      ledger: certificates.slice(fallbackCount),
    };
  }, [certificates]);

  const issuers = useMemo(
    () => Array.from(new Set(certificates.map((c) => c.issuer))),
    [certificates]
  );

  const galleryRows = useMemo(() => {
    const mid = Math.ceil(ledger.length / 2);
    return [ledger.slice(0, mid), ledger.slice(mid)];
  }, [ledger]);

  const setupHero = useCallback((api: StoryMotionApi) => {
    const { gsap, q, reduce } = api;
    if (reduce) return;

    const heroSection = q("[data-page-hero]")[0];
    const heading = q("[data-hero-title]")[0];
    const layers = q(".cert-hero [data-hero-el]");
    const rule = q("[data-hero-rule]");

    // Same proven, flash-free intro as about/contact: opacity is 1 in BOTH
    // states, so the SSR frame and post-hydration frame are identical. Only
    // transform/filter change; from-states are applied synchronously by fromTo.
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

    // Force-complete on either scroll direction if the hero leaves mid-intro.
    if (heroSection) {
      ScrollTrigger.create({
        trigger: heroSection,
        start: "bottom top",
        once: true,
        onLeave: () => intro.progress(1),
        onEnterBack: () => intro.progress(1),
      });
    }

    // Scroll-driven beat on decorative layers only; no pin, no opacity flips.
    if (heroSection) {
      const glow = q(".cert-hero-glow");
      const drift = gsap.timeline({
        scrollTrigger: {
          trigger: heroSection,
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        },
      });
      if (glow.length) drift.to(glow, { xPercent: 6, scale: 1.06, ease: "none" }, 0);
      if (rule.length) drift.to(rule, { xPercent: -2, ease: "none" }, 0);
      if (layers.length) drift.to(layers, { yPercent: -6, ease: "none" }, 0);
    }

    // Obvious, one-time entrance for each featured left/right scene.
    q("[data-cert-scene]").forEach((scene: HTMLElement) => {
      const text = scene.querySelector<HTMLElement>("[data-cert-text]");
      const media = scene.querySelector<HTMLElement>("[data-cert-media]");
      if (!text || !media) return;
      const reverse = scene.dataset.certScene === "reverse";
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
              ? "inset(0% 100% 0% 0% round 16px)"
              : "inset(0% 0% 0% 100% round 16px)",
          },
          {
            opacity: 1,
            x: 0,
            clipPath: "inset(0% 0% 0% 0% round 16px)",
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

    // NOTE: the ledger slider is set up in its own guarded effect below so the
    // pin can be disabled (native, fully scrollable fallback) whenever the two
    // slides would not fit the pinned viewport.
  }, []);

  // Native scroll keeps snap authoritative (no Lenis inertia to fight it).
  useStoryMotion(rootRef, setupHero, { lenis: false });

  /**
   * The certificate ledger is two scroll-driven slides: on any desktop
   * viewport (at least 900x600) we PIN and scrub xPercent -50 so the horizontal
   * movement is always present. Row density is handled in CSS (compacted at
   * narrow/short desktop sizes), so we never fall back to a static column just
   * because the content is tall. Mobile and reduced motion keep the stacked,
   * fully scrollable static fallback so no certificate or image is clipped.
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
        // Settle on a slide end after each wheel stop — never mid-track where
        // certificate titles are clipped on both edges.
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

    // Set up immediately so the pin exists on first paint; a later font-ready
    // refresh just re-measures with the final metrics (never a race where no
    // slider was ever created).
    setup();
    // ScrollTrigger refresh is coordinated by useStoryMotion's fonts.ready.

    return () => {
      cancelled = true;
      mm?.revert();
      mm = null;
      section.classList.remove("record-slider-static", "record-slider-native");
    };
  }, [reduceMotion]);

  // Image viewer: scroll-lock, Escape, focus trap and focus restoration.
  useEffect(() => {
    if (!activeCert) return;
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      closeRef.current?.focus();
    }, 0);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setActiveCert(null);
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      lastFocusedRef.current?.focus?.();
    };
  }, [activeCert]);

  const openViewer = (cert: Certificate) => setActiveCert(cert);
  const closeViewer = () => setActiveCert(null);

  return (
    <div className="story-root">
      <AtmosphereCanvas />
      <div ref={rootRef} className="page-story page-offset">
        <article aria-label="Certificates of Gabriel Nathanael Purba">
          {/* ===== HERO ===== */}
          <section data-page-hero className="cert-hero relative overflow-hidden">
            <div
              className="cert-hero-glow pointer-events-none absolute left-[-6%] bottom-[4%] h-[60vh] w-[48vw] rounded-full blur-3xl opacity-70"
              aria-hidden="true"
              data-parallax="24"
              style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--warm) 16%, transparent), transparent 70%)" }}
            />
            <div
              className="cert-hero-seal pointer-events-none absolute right-[6%] top-[14%] h-[26vw] max-h-[22rem] w-[26vw] max-w-[22rem] rounded-full border border-[var(--border)] opacity-40"
              aria-hidden="true"
            >
              <div className="absolute inset-[12%] rounded-full border border-dashed border-[var(--border-strong)]" />
              <div className="absolute inset-[34%] rounded-full border border-[var(--border)]" />
            </div>
            <div className="cert-hero-stage pin-stage">
              <div className="container relative flex min-h-svh flex-col justify-center py-20 sm:py-24">
                <h1
                  data-hero-title
                  data-split="words"
                  className="display vel-skew text-[clamp(3rem,9vw,8rem)] leading-[0.92] max-w-5xl"
                >
                  Certificates.
                </h1>
                <div data-hero-rule className="edge-rule my-8 sm:my-10" aria-hidden="true" />
                <div className="grid grid-cols-12 gap-x-8 gap-y-8 items-end max-w-4xl">
                  <p
                    data-hero-el
                    className="col-span-12 md:col-span-7 text-base sm:text-lg leading-relaxed text-[var(--foreground-muted)]"
                  >
                    Certificates from courses and <span className="accent-word">hands-on learning</span>.
                  </p>
                  <div
                    data-hero-el
                    className="col-span-12 md:col-span-5 flex flex-wrap items-end gap-x-10 gap-y-5 md:justify-end"
                  >
                    <div>
                      <p className="text-label text-[var(--accent-strong)] mb-1.5">Certificates</p>
                      <p className="display text-[clamp(1.6rem,3vw,2.4rem)] leading-none">
                        {certificates.length}
                      </p>
                    </div>
                    <div>
                      <p className="text-label text-[var(--accent-strong)] mb-1.5">Issuers</p>
                      <p className="display text-[clamp(1.6rem,3vw,2.4rem)] leading-none">
                        {issuers.length}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {certificates.length > 0 ? (
            <>
              {/* ===== FEATURED — alternating left/right with entrance animation ===== */}
              <section className="pb-8 sm:pb-12" aria-label="Credentials">
                {proof.map((cert, index) => {
                  const reverse = index % 2 === 1;
                  return (
                    <motion.article
                      key={cert.id}
                      {...fadeProps}
                      data-cert-scene={reverse ? "reverse" : "forward"}
                      className="container-grid py-12 sm:py-16 lg:py-20 border-t border-[var(--border)]"
                    >
                      <div className="grid grid-cols-12 gap-8 lg:gap-12 items-center">
                        <div
                          data-cert-text
                          className={`col-span-12 lg:col-span-5 flex flex-col gap-5 ${reverse ? "lg:order-2" : "lg:order-1"}`}
                        >
                          <div className="flex items-center gap-4">
                            <span className="text-label text-[var(--foreground-faint)]">{cert.year}</span>
                            <span className="h-px flex-1 bg-[var(--border-strong)]" />
                          </div>
                          <h2 className="display text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.02] tracking-[-0.02em] text-[var(--foreground)]">
                            {cert.title}
                          </h2>
                          <p className="text-base text-[var(--foreground-muted)] leading-relaxed">
                            Issued by <span className="text-[var(--foreground)]">{cert.issuer}</span>
                          </p>
                        </div>

                        <div
                          data-cert-media
                          className={`col-span-12 lg:col-span-7 ${reverse ? "lg:order-1" : "lg:order-2"}`}
                        >
                          <motion.div
                            whileHover={reduceMotion ? undefined : { scale: 1.015 }}
                            transition={{ duration: 0.6, ease: easeOut }}
                          >
                            <button
                              type="button"
                              onClick={() => openViewer(cert)}
                              className="group block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                              aria-label={`Open certificate image: ${cert.title}`}
                            >
                              <div className="relative overflow-hidden bg-[color-mix(in_srgb,var(--surface)_40%,transparent)] border border-[var(--border)]">
                                <div
                                  className="pointer-events-none absolute inset-[-20%] opacity-70"
                                  aria-hidden="true"
                                  data-parallax="18"
                                  style={{ background: "radial-gradient(circle at 50% 40%, color-mix(in srgb, var(--accent) 12%, transparent), transparent 65%)" }}
                                />
                                <div className="relative aspect-[16/9]">
                                  <Image
                                    src={cert.image}
                                    alt={`${cert.title} — ${cert.issuer} (${cert.year})`}
                                    fill
                                    priority={index < 2}
                                    loading={index < 2 ? "eager" : undefined}
                                    fetchPriority={index < 2 ? "high" : "auto"}
                                    className="object-contain p-4 sm:p-6"
                                    sizes="(max-width: 1024px) 100vw, 66vw"
                                  />
                                </div>
                              </div>
                            </button>
                          </motion.div>
                                                  </div>
                      </div>
                    </motion.article>
                  );
                })}
              </section>

              {ledger.length > 0 && (
                <section
                  className="record-slider"
                  aria-label="The full record"
                >
                  <div className="record-slider-stage">
                    <div className="container w-full">
                      <motion.div {...fadeProps} data-record-head className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-4 mb-5">
                        <h2
                          data-split="words"
                          data-split-scroll
                          className="display text-[clamp(2rem,4vw,3.2rem)] leading-[1] tracking-[-0.02em]"
                        >
                          The full record
                        </h2>
                        <p className="text-label text-[var(--foreground-faint)]">
                          {ledger.length} certificates
                        </p>
                      </motion.div>
                      <div className="record-slider-viewport">
                        <div className="record-slider-track">
                          {galleryRows.map((slide, slideIndex) => (
                            <div className="record-slide" key={slideIndex}>
                              {slide.map((cert) => (
                                <button
                                  key={cert.id}
                                  type="button"
                                  onClick={() => openViewer(cert)}
                                  className="record-row"
                                  aria-label={`Inspect certificate: ${cert.title} by ${cert.issuer}, ${cert.year}`}
                                >
                                  <span className="record-row-thumb record-row-thumb-contain">
                                    <Image
                                      src={cert.image}
                                      alt=""
                                      fill
                                      priority={slideIndex === 0}
                                      loading={slideIndex === 0 ? "eager" : undefined}
                                      fetchPriority={slideIndex === 0 ? "high" : "auto"}
                                      className="object-contain"
                                      sizes="(max-width: 639px) 96px, 168px"
                                    />
                                  </span>
                                  <span className="record-row-main">
                                    <span className="record-row-title line-clamp-2 break-words">{cert.title}</span>
                                    <span className="record-row-meta">{cert.issuer}</span>
                                  </span>
                                  <span className="flex items-center gap-4">
                                    <span className="text-label text-[var(--foreground-faint)]">{cert.year}</span>
                                    <span className="record-row-arrow" aria-hidden="true">↗</span>
                                  </span>
                                </button>
                              ))}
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


                    <PageFlowFooter currentHref="/certificates" />
        </article>
      </div>

      {/* Image viewer / lightbox. Its own AnimatePresence is required: the
          page-level <AnimatePresence initial={false}> would otherwise suppress
          this conditional mount's initial fade entirely (instant pop-in). */}
      <AnimatePresence>
        {activeCert ? (
          <motion.div
            key="certificate-viewer"
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.3 }}
            onClick={closeViewer}
            role="presentation"
          >
            <div
              className="absolute inset-0 bg-[var(--overlay)] backdrop-blur-sm"
              aria-hidden="true"
            />
            <motion.div
              key="certificate-viewer-panel"
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-label={`${activeCert.title} certificate`}
              initial={
                reduceMotion
                  ? false
                  : { opacity: 0, y: 24, scale: 0.985, filter: "blur(8px)" }
              }
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={
                reduceMotion
                  ? undefined
                  : { opacity: 0, y: 12, scale: 0.985, filter: "blur(8px)" }
              }
              transition={{ duration: reduceMotion ? 0 : 0.4, ease: easeOut }}
              onClick={(e) => e.stopPropagation()}
              className="relative z-10 w-full max-w-5xl max-h-[92svh] overflow-hidden border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-raised)_96%,transparent)] shadow-[0_30px_90px_-30px_rgb(var(--shadow-color,0_0_0)/0.5)] flex flex-col"
            >
              <div className="flex shrink-0 items-start justify-between gap-4 px-4 sm:px-6 py-4 border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-raised)_92%,transparent)]">
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-semibold tracking-[-0.01em] text-[var(--foreground)] leading-snug break-words">
                    {activeCert.title}
                  </h3>
                  <p className="text-sm text-[var(--foreground-muted)] mt-0.5 break-words">
                    {activeCert.issuer} · {activeCert.year}
                  </p>
                </div>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={closeViewer}
                  className="h-11 w-11 shrink-0 inline-flex items-center justify-center rounded-xl border border-[var(--border)] text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:border-[var(--border-strong)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                  aria-label="Close certificate viewer"
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
              <div data-lenis-prevent className="relative flex-1 min-h-0 overflow-y-auto overscroll-contain bg-[color-mix(in_srgb,var(--surface)_55%,transparent)]">
                <div className="relative w-full h-[min(60svh,42rem)] min-h-[240px] sm:h-[min(70svh,44rem)]">
                  <Image
                    src={activeCert.image}
                    alt={`${activeCert.title} — ${activeCert.issuer} certificate, ${activeCert.year}`}
                    fill
                    className="object-contain p-4 sm:p-6 md:p-8"
                    sizes="(max-width: 1024px) 100vw, 1024px"
                    priority
                  />
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
