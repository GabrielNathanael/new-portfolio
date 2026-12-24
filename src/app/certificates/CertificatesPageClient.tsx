"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { PageFlowFooter } from "@/components/layout/PageFlowFooter";
import { EASE_M3_DECELERATE, Reveal } from "@/components/motion/Reveal";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { HeroShapes } from "@/components/ui/HeroShapes";
import type { Certificate } from "@/lib/contentful/types";

interface Props {
  certificates: Certificate[];
}

function CertificateViewer({
  cert,
  onClose,
  dialogRef,
  closeRef,
  reduce,
}: {
  cert: Certificate;
  onClose: () => void;
  dialogRef: React.RefObject<HTMLDivElement | null>;
  closeRef: React.RefObject<HTMLButtonElement | null>;
  reduce: boolean;
}) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 0);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose, closeRef, dialogRef]);

  return (
    <>
      <motion.div
        className="md-scrim fixed inset-0 z-[200]"
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={reduce ? undefined : { opacity: 0 }}
        transition={{ duration: reduce ? 0 : 0.2 }}
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="fixed inset-0 z-[200] overflow-y-auto p-3 sm:p-6" onClick={onClose}>
        <div className="md-dialog-wrap flex min-h-full items-center justify-center">
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={`${cert.title} certificate`}
            initial={reduce ? false : { opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, scale: 0.9 }}
            transition={{ duration: reduce ? 0 : 0.3, ease: EASE_M3_DECELERATE }}
            onClick={(event) => event.stopPropagation()}
            className="md-dialog md-dialog--wide"
          >
            <div className="md-dialog__head">
              <div className="min-w-0">
                <h2 className="md-dialog__title break-words">{cert.title}</h2>
                <p className="md-body-medium mt-1 text-[var(--md-sys-color-on-surface-variant)]">
                  {cert.issuer} · {cert.year}
                </p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                className="md-icon-button -mr-2 -mt-2"
                aria-label="Close certificate viewer"
              >
                <MaterialIcon name="close" size={24} />
              </button>
            </div>

            <div className="md-dialog__body">
              <div className="relative h-[min(62svh,44rem)] min-h-[240px] w-full overflow-hidden rounded-[12px] bg-[var(--md-sys-color-surface-container-low)]">
                <Image
                  src={cert.image}
                  alt={`${cert.title} — ${cert.issuer} certificate, ${cert.year}`}
                  fill
                  className="object-contain p-3 sm:p-5"
                  sizes="(max-width: 1024px) 100vw, 1024px"
                  priority
                />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
}

const cardTints = [
  "bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]",
  "bg-[var(--md-sys-color-tertiary-container)] text-[var(--md-sys-color-on-tertiary-container)]",
  "bg-[var(--md-ext-color-sun-container)] text-[var(--md-ext-color-on-sun-container)]",
  "bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]",
];

export function CertificatesPageClient({ certificates }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const [activeCert, setActiveCert] = useState<Certificate | null>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const [activeDot, setActiveDot] = useState(0);
  const [canScroll, setCanScroll] = useState(false);
  const [visibleLedger, setVisibleLedger] = useState(8);
  const [autoPlay, setAutoPlay] = useState(true);
  const [hoverPaused, setHoverPaused] = useState(false);
  const reduce = !!useReducedMotion();

  // Controls (arrows + dots) only exist when the rail actually overflows.
  useEffect(() => {
    const el = carouselRef.current;
    if (!el) return;
    const measure = () => setCanScroll(el.scrollWidth > el.clientWidth + 4);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [certificates.length]);

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el) return;
    const children = Array.from(el.children) as HTMLElement[];
    let best = 0;
    let min = Number.POSITIVE_INFINITY;
    children.forEach((child, index) => {
      const distance = Math.abs(child.offsetLeft - el.scrollLeft);
      if (distance < min) {
        min = distance;
        best = index;
      }
    });
    setActiveDot(best);
  };

  const scrollToDot = (index: number) => {
    const child = carouselRef.current?.children[index] as HTMLElement | undefined;
    child?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
  };

  const scrollByStep = (direction: 1 | -1) => {
    setAutoPlay(false);
    const lastIndex = Math.max(proof.length - 1, 0);
    const next = Math.min(Math.max(activeDot + direction, 0), lastIndex);
    scrollToDot(next);
  };

  const { proof, ledger } = useMemo(() => {
    const highlighted = certificates.filter((cert) => cert.highlight);
    if (highlighted.length > 0) {
      return { proof: highlighted, ledger: certificates.filter((cert) => !cert.highlight) };
    }
    const fallbackCount = certificates.length > 4 ? 4 : certificates.length;
    return {
      proof: certificates.slice(0, fallbackCount),
      ledger: certificates.slice(fallbackCount),
    };
  }, [certificates]);

  // Continuous, meaningful motion: the highlighted carousel advances on its
  // own (Material carousel behaviour), pausing on hover/focus, stopping when
  // the user takes over, and never running under reduced motion.
  useEffect(() => {
    if (!canScroll || !autoPlay || hoverPaused || reduce || proof.length < 2) return;
    const timer = window.setInterval(() => {
      const el = carouselRef.current;
      if (!el) return;
      const next = (activeDot + 1) % proof.length;
      const child = el.children[next] as HTMLElement | undefined;
      child?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
    }, 6000);
    return () => window.clearInterval(timer);
  }, [canScroll, autoPlay, hoverPaused, reduce, activeDot, proof.length]);

  const openViewer = (cert: Certificate) => {
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    setActiveCert(cert);
  };
  const closeViewer = () => {
    setActiveCert(null);
    window.setTimeout(() => lastFocusedRef.current?.focus?.(), 0);
  };

  return (
    <div className="md-page">
      {/* ============================= HERO ============================= */}
      <section className="relative overflow-hidden pt-6 pb-8 sm:pt-10" aria-label="Certificates">
        <HeroShapes variant="certificates" />

        <div className="relative">
          <Reveal>
            <p className="md-label-large md-text-primary inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[var(--md-sys-color-tertiary)]" aria-hidden="true" />
              Credentials
            </p>
            <h1 className="md-display-large mt-4 max-w-4xl">Certificates</h1>
            <p className="md-body-large md-text-variant mt-5 max-w-2xl">
              Certificates from courses and{" "}
              <span className="text-[var(--md-sys-color-primary)]">hands-on learning</span>.
            </p>
          </Reveal>
        </div>
      </section>

      {certificates.length > 0 ? (
        <>
          {/* =========================== HIGHLIGHTED ===================== */}
          {proof.length > 0 && (
            <section
              className="md-section-tight"
              aria-label="Highlighted credentials"
              onPointerEnter={() => setHoverPaused(true)}
              onPointerLeave={() => setHoverPaused(false)}
              onFocusCapture={() => setHoverPaused(true)}
              onBlurCapture={() => setHoverPaused(false)}
            >
              <div className="md-section-head">
                <h2 className="md-headline-medium">Highlighted</h2>
                {canScroll && proof.length > 1 ? (
                  <div className="flex items-center gap-1">
                    {!reduce ? (
                      <button
                        type="button"
                        className="md-icon-button"
                        aria-label={autoPlay ? "Pause automatic slideshow" : "Play automatic slideshow"}
                        onClick={() => setAutoPlay((value) => !value)}
                      >
                        <MaterialIcon name={autoPlay ? "pause" : "play_arrow"} size={24} />
                      </button>
                    ) : null}
                    <button
                      type="button"
                      className="md-icon-button"
                      aria-label="Previous certificate"
                      onClick={() => scrollByStep(-1)}
                      disabled={activeDot === 0}
                    >
                      <MaterialIcon name="chevron_left" size={24} />
                    </button>
                    <button
                      type="button"
                      className="md-icon-button"
                      aria-label="Next certificate"
                      onClick={() => scrollByStep(1)}
                      disabled={activeDot >= proof.length - 1}
                    >
                      <MaterialIcon name="chevron_right" size={24} />
                    </button>
                  </div>
                ) : null}
              </div>
              <div className="md-carousel relative" ref={carouselRef} onScroll={handleCarouselScroll}>
                {proof.map((cert, index) => (
                  <div key={cert.id} className="md-carousel-item">
                    <article
                      className={`md-card md-card--elevated group flex h-full flex-col overflow-hidden rounded-[24px] ${cardTints[index % cardTints.length]}`}
                    >
                      <button
                        type="button"
                        onClick={() => openViewer(cert)}
                        className="md-card__media md-media-zoom aspect-[4/3] w-full cursor-pointer"
                        aria-label={`Open certificate image: ${cert.title}`}
                      >
                        <Image
                          src={cert.image}
                          alt={`${cert.title} — ${cert.issuer} (${cert.year})`}
                          fill
                          className="object-contain p-4"
                          sizes="(max-width: 640px) 84vw, 380px"
                        />
                      </button>
                      <div className="md-card__body flex-1">
                        <span className="md-label-medium opacity-80">
                          {cert.issuer} · {cert.year}
                        </span>
                        <h3 className="md-title-large">{cert.title}</h3>
                      </div>
                      <div className="md-card__actions">
                        <button
                          type="button"
                          onClick={() => openViewer(cert)}
                          className="md-btn md-btn--contrast"
                        >
                          View certificate <MaterialIcon name="arrow_outward" size={16} />
                        </button>
                      </div>
                    </article>
                  </div>
                ))}
              </div>
              {canScroll && proof.length > 1 ? (
                <div className="md-carousel-dots">
                  {proof.map((cert, index) => (
                    <button
                      key={cert.id}
                      type="button"
                      aria-label={`Go to ${cert.title}`}
                      className={`md-carousel-dot ${index === activeDot ? "is-active" : ""}`}
                      onClick={() => {
                        setAutoPlay(false);
                        scrollToDot(index);
                      }}
                    />
                  ))}
                </div>
              ) : null}
            </section>
          )}

          {/* ============================ LEDGER ========================= */}
          {ledger.length > 0 && (
            <section className="md-section" aria-label="The full record">
              <div className="md-section-head">
                <h2 className="md-headline-medium">The full record</h2>
                <p className="md-label-medium text-[var(--md-sys-color-on-surface-variant)]">
                  {ledger.length} certificates
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
                {ledger.slice(0, visibleLedger).map((cert, index) => (
                  <Reveal key={cert.id} delay={Math.min(index * 0.03, 0.15)}>
                    <button
                      type="button"
                      onClick={() => openViewer(cert)}
                      className="md-card md-card--outlined md-card--interactive group flex w-full items-center gap-3 p-3 text-left sm:block sm:overflow-hidden sm:rounded-[16px] sm:p-0"
                      aria-label={`Inspect certificate: ${cert.title} by ${cert.issuer}, ${cert.year}`}
                    >
                      <span className="relative block h-16 w-24 shrink-0 overflow-hidden rounded-[8px] bg-[var(--md-sys-color-surface-container-high)] sm:aspect-[4/3] sm:h-auto sm:w-full sm:rounded-none">
                        <Image
                          src={cert.image}
                          alt=""
                          fill
                          className="object-contain p-1 sm:p-3"
                          sizes="(max-width: 640px) 96px, (max-width: 1024px) 50vw, 25vw"
                        />
                      </span>
                      <span className={`block min-w-0 flex-1 rounded-[8px] p-2 sm:rounded-none sm:p-4 ${cardTints[index % cardTints.length]}`}>
                        <span className="mb-1 flex items-center gap-1.5">
                          <MaterialIcon name="workspace_premium" size={16} className="opacity-80" />
                          <span className="md-body-small opacity-80">
                            {cert.issuer} · {cert.year}
                          </span>
                        </span>
                        <span className="md-title-small line-clamp-2 block">{cert.title}</span>
                      </span>
                    </button>
                  </Reveal>
                ))}
              </div>

              {visibleLedger < ledger.length ? (
                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    className="md-btn md-btn--tonal"
                    onClick={() => setVisibleLedger((count) => count + 8)}
                  >
                    Show more <MaterialIcon name="expand_more" size={18} />
                  </button>
                </div>
              ) : null}
            </section>
          )}
        </>
      ) : (
        <section className="md-section" aria-label="No certificates">
          <div className="md-card md-card--outlined flex flex-col items-center gap-3 rounded-[24px] p-10 text-center">
            <MaterialIcon name="workspace_premium" size={40} className="text-[var(--md-sys-color-primary)]" />
            <p className="md-title-medium">No certificates to show yet</p>
            <p className="md-body-medium max-w-sm text-[var(--md-sys-color-on-surface-variant)]">
              Verified learning will be collected here.
            </p>
          </div>
        </section>
      )}

      <PageFlowFooter currentHref="/certificates" />

      <AnimatePresence>
        {activeCert ? (
          <CertificateViewer
            cert={activeCert}
            onClose={closeViewer}
            dialogRef={dialogRef}
            closeRef={closeRef}
            reduce={reduce}
          />
        ) : null}
      </AnimatePresence>
    </div>
  );
}
