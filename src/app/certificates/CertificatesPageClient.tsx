"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import type { Certificate } from "@/lib/contentful/types";

gsap.registerPlugin(ScrollTrigger);

const ITEMS_PER_PAGE = 8;

interface Props { certificates: Certificate[]; }

function getIssuers(certs: Certificate[]): string[] {
  return Array.from(new Set(certs.map((c) => c.issuer))).sort();
}

export function CertificatesPageClient({ certificates }: Props) {
  const pageRef = useRef<HTMLDivElement>(null);
  const issuerRef = useRef<HTMLDivElement>(null);
  const issuerInputRef = useRef<HTMLInputElement>(null);
  const [activeIssuer, setActiveIssuer] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [lightbox, setLightbox] = useState<Certificate | null>(null);
  const [issuerOpen, setIssuerOpen] = useState(false);
  const [issuerQuery, setIssuerQuery] = useState("");

  const issuers = useMemo(() => getIssuers(certificates), [certificates]);
  const filteredIssuers = useMemo(() => {
    const q = issuerQuery.trim().toLowerCase();
    if (!q) return issuers;
    return issuers.filter((i) => i.toLowerCase().includes(q));
  }, [issuers, issuerQuery]);

  const filtered = activeIssuer === "All" ? certificates : certificates.filter((c) => c.issuer === activeIssuer);
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE) || 1;
  const paginated = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  useEffect(() => { setCurrentPage(1); }, [activeIssuer]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".cert-reveal", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: "power3.out" });
    }, pageRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") setLightbox(null); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = lightbox ? "hidden" : "";
    return () => { document.body.style.overflow = prev; };
  }, [lightbox]);

  useEffect(() => {
    if (!issuerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setIssuerOpen(false); setIssuerQuery(""); }
    };
    const onClick = (e: MouseEvent) => {
      if (issuerRef.current && !issuerRef.current.contains(e.target as Node)) {
        setIssuerOpen(false);
        setIssuerQuery("");
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    const t = setTimeout(() => issuerInputRef.current?.focus(), 0);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onClick);
      clearTimeout(t);
    };
  }, [issuerOpen]);

  const selectIssuer = (value: string) => {
    setActiveIssuer(value);
    setIssuerOpen(false);
    setIssuerQuery("");
  };

  return (
    <div ref={pageRef} className="page-offset">
      <section className="container-grid pt-8 pb-10 sm:pt-12 sm:pb-14">
        <div className="grid grid-cols-12 gap-6 items-end border-b border-[var(--border)] pb-8 sm:pb-10">
          <div className="col-span-12 lg:col-span-8">
            <h1 className="cert-reveal display text-[clamp(2.8rem,7vw,6rem)] leading-[0.96]">Credential <span className="text-[var(--accent-strong)]">archive</span></h1>
          </div>
          <p className="cert-reveal col-span-12 lg:col-span-4 text-[var(--foreground-muted)] text-lg leading-relaxed lg:pb-1">
            {certificates.length}{" "}certifications from platforms and organisations I&apos;ve learned with.
          </p>
        </div>
      </section>

      <section className="container-grid pb-8 sm:pb-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
            <span className="text-label text-[var(--foreground-faint)]">{filtered.length} certificate{filtered.length !== 1 ? "s" : ""}</span>
            <div ref={issuerRef} className="relative w-full sm:w-[320px]">
              <button
                type="button"
                onClick={() => setIssuerOpen((v) => !v)}
                aria-haspopup="listbox"
                aria-expanded={issuerOpen}
                className="w-full flex min-h-[44px] items-center justify-between gap-3 border border-[var(--border)] bg-transparent px-4 py-2.5 text-left text-sm text-[var(--foreground)] hover:border-[var(--border-strong)] transition-colors"
              >
                <span className={`truncate ${activeIssuer === "All" ? "text-[var(--foreground-muted)]" : "text-[var(--foreground)]"}`}>
                  {activeIssuer === "All" ? "All issuers" : activeIssuer}
                </span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 text-[var(--foreground-faint)] transition-transform ${issuerOpen ? "rotate-180" : ""}`} aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
              </button>

              <AnimatePresence>
                {issuerOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16 }}
                    className="absolute left-0 right-0 z-30 mt-2 w-full border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-raised)_96%,transparent)] backdrop-blur-xl shadow-[0_16px_40px_rgb(var(--shadow-color)/0.12)]"
                  >
                    <div className="p-2 border-b border-[var(--border)]">
                      <input
                        ref={issuerInputRef}
                        type="text"
                        value={issuerQuery}
                        onChange={(e) => setIssuerQuery(e.target.value)}
                        placeholder="Search issuer..."
                        className="w-full min-h-[44px] bg-transparent border border-[var(--border)] px-3 py-2 text-sm text-[var(--foreground)] placeholder:text-[var(--foreground-faint)] outline-none focus:border-[color-mix(in_srgb,var(--accent)_45%,var(--border))]"
                      />
                    </div>
                    <ul role="listbox" aria-label="Issuers" className="max-h-[min(16rem,40dvh)] overflow-auto overscroll-contain py-1">
                      <li>
                        <button
                          type="button"
                          role="option"
                          aria-selected={activeIssuer === "All"}
                          onClick={() => selectIssuer("All")}
                          className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${activeIssuer === "All" ? "text-[var(--accent-strong)] bg-[color-mix(in_srgb,var(--accent-subtle)_35%,transparent)]" : "text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-[color-mix(in_srgb,var(--surface)_55%,transparent)]"}`}
                        >
                          All issuers
                        </button>
                      </li>
                      {filteredIssuers.length > 0 ? (
                        filteredIssuers.map((issuer) => (
                          <li key={issuer}>
                            <button
                              type="button"
                              role="option"
                              aria-selected={activeIssuer === issuer}
                              onClick={() => selectIssuer(issuer)}
                              className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${activeIssuer === issuer ? "text-[var(--accent-strong)] bg-[color-mix(in_srgb,var(--accent-subtle)_35%,transparent)]" : "text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-[color-mix(in_srgb,var(--surface)_55%,transparent)]"}`}
                            >
                              {issuer}
                            </button>
                          </li>
                        ))
                      ) : (
                        <li className="px-4 py-3 text-sm text-[var(--foreground-faint)]">No issuer found</li>
                      )}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
          {activeIssuer !== "All" && (
            <button onClick={() => selectIssuer("All")} className="inline-flex min-h-[44px] items-center self-start sm:self-auto text-label text-[var(--foreground-muted)] hover:text-[var(--accent)] transition-colors">
              Clear filter
            </button>
          )}
        </div>
      </section>

      <section className="container-grid pb-16 sm:pb-24">
        <AnimatePresence mode="wait">
          {paginated.length > 0 ? (
          <motion.div key={`${activeIssuer}-${currentPage}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10 sm:gap-x-8 sm:gap-y-12">
            {paginated.map((cert, i) => (
              <motion.button key={cert.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: i * 0.04, ease: [0.16, 1, 0.3, 1] }} className="group text-left w-full flex flex-col" onClick={() => setLightbox(cert)}>
                <div className="relative h-44 sm:h-48 bg-[color-mix(in_srgb,var(--surface)_35%,transparent)] overflow-hidden">
                  <Image src={cert.image} alt={cert.title} fill className="object-contain p-4 transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.03]" sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 25vw" />
                </div>
                <div className="pt-4 border-t border-[var(--border)] mt-3">
                  <h3 className="font-semibold text-[0.98rem] leading-snug tracking-[-0.01em] text-[var(--foreground)] group-hover:text-[var(--accent-strong)] transition-colors mb-1.5">{cert.title}</h3>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-[var(--foreground-muted)] truncate">{cert.issuer}</span>
                    <span className="text-label text-[var(--foreground-faint)] shrink-0">{cert.year}</span>
                  </div>
                </div>
              </motion.button>
            ))}
          </motion.div>
          ) : (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-20 text-center border-t border-b border-[var(--border)]">
              <p className="text-[var(--foreground-muted)] mb-2">
                {certificates.length === 0 ? "No certificates to show yet." : <>No certificates found for <span className="text-[var(--accent)] font-medium">{activeIssuer}</span>.</>}
              </p>
              {certificates.length > 0 && activeIssuer !== "All" && (
                <button onClick={() => setActiveIssuer("All")} className="inline-flex min-h-[44px] items-center justify-center text-sm font-medium text-[var(--foreground)] underline underline-offset-4 hover:text-[var(--accent)] transition-colors mt-2 px-2">Clear filter</button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-12 pt-6 border-t border-[var(--border)] gap-4 flex-wrap">
            <span className="text-label text-[var(--foreground-faint)]">{(currentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)} of {filtered.length}</span>
            <div className="flex items-center gap-2 flex-wrap justify-end max-w-full">
              <button onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1} className="h-9 w-9 shrink-0 text-[var(--foreground-muted)] disabled:opacity-30 hover:text-[var(--foreground)] transition-colors" aria-label="Previous page">‹</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button key={p} onClick={() => setCurrentPage(p)} className={`h-9 w-9 shrink-0 text-sm font-medium transition-colors border-b ${currentPage === p ? "text-[var(--accent-strong)] border-[var(--accent)]" : "text-[var(--foreground-muted)] border-transparent hover:text-[var(--foreground)]"}`} aria-label={`Page ${p}`} aria-current={currentPage === p ? "page" : undefined}>{p}</button>
              ))}
              <button onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="h-9 w-9 shrink-0 text-[var(--foreground-muted)] disabled:opacity-30 hover:text-[var(--foreground)] transition-colors" aria-label="Next page">›</button>
            </div>
          </div>
        )}
      </section>

      <AnimatePresence>
        {lightbox && (
          <motion.div className="fixed inset-0 z-50 overflow-y-auto" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setLightbox(null)}>
            <div className="fixed inset-0 bg-[var(--overlay)] backdrop-blur-sm" />
            <div className="flex min-h-full items-center justify-center p-4 sm:p-6">
              <motion.div className="relative z-10 my-4 w-full max-w-2xl rounded-[24px] border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-raised)_95%,transparent)] overflow-hidden" initial={{ scale: 0.96, y: 16, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: 0.96, y: 12, opacity: 0 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={lightbox.title}>
                <div className="relative h-[min(16rem,40dvh)] sm:h-96 bg-[color-mix(in_srgb,var(--surface)_55%,transparent)]">
                  <Image src={lightbox.image} alt={lightbox.title} fill className="object-contain p-4 sm:p-5" sizes="(max-width: 640px) calc(100vw - 2rem), 672px" />
                </div>
                <div className="p-5 sm:p-6 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="text-xl font-semibold tracking-[-0.02em] text-[var(--foreground)] mb-1 break-words">{lightbox.title}</h3>
                    <p className="text-[var(--foreground-muted)] break-words">{lightbox.issuer} · {lightbox.year}</p>
                  </div>
                  <button onClick={() => setLightbox(null)} className="h-11 w-11 shrink-0 inline-flex items-center justify-center rounded-xl border border-[var(--border)] text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors" aria-label="Close">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
                  </button>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
