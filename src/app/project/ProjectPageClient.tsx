"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { gsap } from "gsap";
import Image from "next/image";
import type { Project } from "@/lib/contentful/types";

const ITEMS_PER_PAGE = 6;

interface ProjectPageClientProps {
  projects: Project[];
  tagCategories?: Record<string, string[]>;
}

function ProjectModal({ project, onClose }: { project: Project; onClose: () => void }) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [onClose]);

  return (
    <>
      <motion.div className="fixed inset-0 z-50 bg-[var(--overlay)] backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <div className="fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6">
        <div className="min-h-full flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl overflow-hidden rounded-[24px] border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-raised)_92%,transparent)] grid md:grid-cols-[1.1fr_0.9fr]"
          >
            <button onClick={onClose} aria-label="Close" className="absolute top-3 right-3 z-20 h-10 w-10 inline-flex items-center justify-center rounded-xl border border-[var(--border)] bg-[color-mix(in_srgb,var(--background)_70%,transparent)] text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:border-[color-mix(in_srgb,var(--accent)_30%,var(--border))] transition-colors">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
            </button>
            <div className="relative min-h-[280px] md:min-h-[520px] bg-[color-mix(in_srgb,var(--surface)_55%,transparent)] p-5 sm:p-8 flex items-center justify-center">
              <Image src={project.image} alt={project.title} width={project.imageWidth || 1200} height={project.imageHeight || 800} className="w-full h-auto max-h-[60vh] object-contain rounded-xl" sizes="(max-width: 768px) 100vw, 55vw" priority />
            </div>
            <div className="p-6 sm:p-8 flex flex-col gap-4">
              <div className="flex items-center gap-2 flex-wrap pr-10">
                <span className="text-label px-2.5 py-1 rounded-full border border-[color-mix(in_srgb,var(--accent)_30%,var(--border))] bg-[color-mix(in_srgb,var(--accent-subtle)_50%,transparent)] text-[var(--accent-strong)]">{project.projectType}</span>
                <span className="text-label text-[var(--foreground-faint)]">{project.year}</span>
              </div>
              <h2 className="display text-[clamp(1.7rem,3vw,2.4rem)] leading-[0.95]">{project.title}</h2>
              <p className="text-[var(--foreground-muted)] leading-relaxed">{project.description}</p>
              {Array.isArray(project.tags) && project.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {project.tags.map((t) => (
                    <span key={t} className="tag !text-[0.78rem] !py-1 !px-2.5">{t}</span>
                  ))}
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

export function ProjectPageClient({ projects = [], tagCategories = {} }: ProjectPageClientProps) {
  const [activeFilter, setActiveFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [openCategories, setOpenCategories] = useState<Set<string>>(new Set());
  const headerRef = useRef<HTMLDivElement>(null);

  const safeProjects = Array.isArray(projects) ? projects : [];
  const safeTagCategories = tagCategories && typeof tagCategories === "object" ? tagCategories : {};

  const toggleCategory = useCallback((category: string) => {
    setOpenCategories((prev) => {
      const next = new Set(prev);
      next.has(category) ? next.delete(category) : next.add(category);
      return next;
    });
  }, []);

  const getTags = (p: Project) => Array.isArray(p?.tags) ? p.tags : [];
  const filtered = activeFilter === "All" ? safeProjects : safeProjects.filter((p) => getTags(p).includes(activeFilter));
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE) || 1;
  const paginated = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  useEffect(() => { setCurrentPage(1); }, [activeFilter]);
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".project-reveal", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: "power3.out" });
    }, headerRef);
    return () => ctx.revert();
  }, []);

  return (
    <div className="page-offset">
      <section ref={headerRef} className="container-grid pt-8 pb-10 sm:pt-12 sm:pb-14">
        <div className="grid grid-cols-12 gap-6 items-end border-b border-[var(--border)] pb-8 sm:pb-10">
          <div className="col-span-12 lg:col-span-8">
            <h1 className="project-reveal display text-[clamp(2.8rem,7vw,6rem)] leading-[0.96]">Selected <span className="text-[var(--accent-strong)]">projects</span></h1>
          </div>
          <p className="project-reveal col-span-12 lg:col-span-4 text-[var(--foreground-muted)] text-lg leading-relaxed lg:pb-1">
            A mix of work and personal projects — products, experiments, and builds I&apos;ve shipped.
          </p>
        </div>
      </section>

      <section className="container-grid pb-8 sm:pb-10">
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3">
              <button onClick={() => setActiveFilter("All")} className={`inline-flex items-center min-h-[44px] py-2 text-xs font-semibold tracking-[0.08em] uppercase transition-colors border-b ${activeFilter === "All" ? "text-[var(--accent-strong)] border-[var(--accent)]" : "text-[var(--foreground-muted)] border-transparent hover:text-[var(--foreground)]"}`}>All</button>
              <span className="text-label text-[var(--foreground-faint)]">{filtered.length} project{filtered.length !== 1 ? "s" : ""}</span>
            </div>
            {activeFilter !== "All" && <button onClick={() => setActiveFilter("All")} className="inline-flex items-center min-h-[44px] py-2 text-label text-[var(--foreground-muted)] hover:text-[var(--accent)] transition-colors">Clear filter</button>}
          </div>
          <div className="flex flex-wrap gap-x-8 gap-y-4 border-t border-[var(--border)] pt-5">
            {Object.entries(safeTagCategories).map(([category, tags]) => {
              const safeTags = Array.isArray(tags) ? tags : [];
              if (safeTags.length === 0) return null;
              const isOpen = openCategories.has(category);
              const hasActive = safeTags.includes(activeFilter);
              return (
                <div key={category} className="min-w-[140px]">
                  <button onClick={() => toggleCategory(category)} className="flex items-center gap-2 min-h-[44px] py-1.5 text-label text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors mb-1">
                    <motion.span animate={{ rotate: isOpen ? 90 : 0 }} transition={{ duration: 0.2 }} className="inline-flex">›</motion.span>
                    {category}
                    {hasActive && <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />}
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
                        <div className="flex flex-wrap gap-x-3 gap-y-1 pb-1">
                          {safeTags.map((tag) => (
                            <button key={tag} onClick={() => setActiveFilter(tag)} className={`inline-flex items-center min-h-[44px] py-2 text-[0.78rem] transition-colors underline-offset-4 ${activeFilter === tag ? "text-[var(--accent-strong)] underline decoration-[color-mix(in_srgb,var(--accent)_45%,transparent)]" : "text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:underline"}`}>{tag}</button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="container-grid pb-16 sm:pb-24">
        <AnimatePresence mode="wait">
          {paginated.length > 0 ? (
            <motion.div key={`${activeFilter}-${currentPage}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-12 sm:gap-x-8 sm:gap-y-14">
              {paginated.map((project, i) => (
                <motion.article key={project.id} initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }} className="group cursor-pointer flex flex-col" onClick={() => setSelectedProject(project)}>
                  <div className={`relative overflow-hidden bg-[color-mix(in_srgb,var(--surface)_55%,transparent)] ${project.orientation === "vertical" ? "aspect-[3/4]" : "aspect-[16/10]"}`}>
                    <Image src={project.image} alt={project.title} fill className="object-cover transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.03]" sizes="(max-width:768px) 100vw, (max-width:1280px) 50vw, 33vw" />
                    <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[color-mix(in_srgb,var(--background)_35%,transparent)] to-transparent opacity-70" />
                    <div className="absolute top-3 left-3 flex gap-2">
                      <span className="text-[0.68rem] font-medium tracking-[0.08em] uppercase px-2 py-1 bg-[color-mix(in_srgb,var(--surface-raised)_88%,transparent)] text-[var(--foreground)] backdrop-blur-sm">{project.projectType}</span>
                    </div>
                    <div className="absolute top-3 right-3"><span className="text-[0.7rem] font-medium px-2 py-1 bg-[color-mix(in_srgb,var(--background)_55%,transparent)] text-[var(--foreground)] backdrop-blur-sm">{project.year}</span></div>
                  </div>
                  <div className="pt-4 sm:pt-5 flex flex-col gap-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="font-semibold text-[1.15rem] sm:text-[1.25rem] leading-snug tracking-[-0.02em] text-[var(--foreground)] group-hover:text-[var(--accent-strong)] transition-colors">{project.title}</h2>
                      <span className="shrink-0 text-[var(--foreground-faint)] group-hover:text-[var(--accent)] transition-colors" aria-hidden="true">↗</span>
                    </div>
                    <p className="text-sm text-[var(--foreground-muted)] leading-relaxed line-clamp-2">{project.description}</p>
                    <div className="flex flex-wrap gap-x-2.5 gap-y-1 text-[0.72rem] text-[var(--foreground-faint)]">
                      {getTags(project).slice(0, 4).map((t) => <span key={t} className={t === activeFilter ? "text-[var(--accent-strong)]" : ""}>{t}</span>)}
                      {getTags(project).length > 4 && <span>+{getTags(project).length - 4}</span>}
                    </div>
                    <div className="mt-1 pt-3 border-t border-[var(--border)] flex flex-wrap items-center gap-x-4 gap-y-1" onClick={(e) => e.stopPropagation()}>
                      {project.demoUrl && <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center min-h-[44px] py-2 text-xs font-semibold tracking-[0.04em] uppercase text-[var(--foreground)] hover:text-[var(--accent-strong)] transition-colors">Live</a>}
                      {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center min-h-[44px] py-2 text-xs font-semibold tracking-[0.04em] uppercase text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors">GitHub</a>}
                      <button onClick={(e) => { e.stopPropagation(); setSelectedProject(project); }} className="ml-auto inline-flex items-center min-h-[44px] py-2 text-xs font-medium text-[var(--foreground-muted)] hover:text-[var(--accent)] transition-colors">Details</button>
                    </div>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-20 text-center border-t border-b border-[var(--border)]">
              <p className="text-[var(--foreground-muted)] mb-2">
                {safeProjects.length === 0 ? "No projects to show yet." : <>No projects found for <span className="text-[var(--accent)] font-medium">{activeFilter}</span>.</>}
              </p>
              {safeProjects.length > 0 && activeFilter !== "All" && (
                <button onClick={() => setActiveFilter("All")} className="inline-flex items-center min-h-[44px] text-sm font-medium text-[var(--foreground)] underline underline-offset-4 hover:text-[var(--accent)] transition-colors mt-2">Clear filter</button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-12 pt-6 border-t border-[var(--border)] gap-4 flex-wrap">
            <span className="text-label text-[var(--foreground-faint)]">{(currentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)} of {filtered.length}</span>
            <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
              <button onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1} aria-label="Previous page" className="inline-flex h-10 w-10 min-h-[44px] min-w-[44px] items-center justify-center text-[var(--foreground-muted)] disabled:opacity-30 hover:text-[var(--foreground)] transition-colors">‹</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button key={p} onClick={() => setCurrentPage(p)} aria-label={`Page ${p}`} aria-current={currentPage === p ? "page" : undefined} className={`inline-flex h-10 w-10 min-h-[44px] min-w-[44px] items-center justify-center text-sm font-medium transition-colors border-b ${currentPage === p ? "text-[var(--accent-strong)] border-[var(--accent)]" : "text-[var(--foreground-muted)] border-transparent hover:text-[var(--foreground)]"}`}>{p}</button>
              ))}
              <button onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} aria-label="Next page" className="inline-flex h-10 w-10 min-h-[44px] min-w-[44px] items-center justify-center text-[var(--foreground-muted)] disabled:opacity-30 hover:text-[var(--foreground)] transition-colors">›</button>
            </div>
          </div>
        )}
      </section>

      <AnimatePresence>{selectedProject && <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />}</AnimatePresence>
    </div>
  );
}
