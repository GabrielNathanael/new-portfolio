"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { PageFlowFooter } from "@/components/layout/PageFlowFooter";
import { EASE_M3_DECELERATE, Reveal } from "@/components/motion/Reveal";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { GlareCard } from "@/components/ui/GlareCard";
import { HeroShapes } from "@/components/ui/HeroShapes";
import type { Project } from "@/lib/contentful/types";

interface ProjectPageClientProps {
  highlights: Project[];
  archive: Project[];
  totalCount: number;
}

/** Keep card descriptions scannable; the dialog shows the full text. */
function shortDescription(text: string, max = 180): string {
  if (!text || text.length <= max) return text;
  const slice = text.slice(0, max);
  const cut = slice.lastIndexOf(" ");
  return `${(cut > 100 ? slice.slice(0, cut) : slice).trim()}…`;
}

function ProjectDialog({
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
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => closeRef.current?.focus(), 0);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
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
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, closeRef, dialogRef]);

  const tags = Array.isArray(project.tags) ? project.tags : [];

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
      <div
        className="fixed inset-0 z-[200] overflow-y-auto p-3 sm:p-6"
        onClick={onClose}
      >
        <div className="md-dialog-wrap flex min-h-full items-center justify-center">
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={project.title}
            initial={reduce ? false : { opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, scale: 0.9 }}
            transition={{ duration: reduce ? 0 : 0.3, ease: EASE_M3_DECELERATE }}
            onClick={(event) => event.stopPropagation()}
            className="md-dialog md-dialog--wide"
          >
            <div className="md-dialog__head">
              <div className="min-w-0">
                <h2 className="md-dialog__title break-words">{project.title}</h2>
                <p className="md-body-medium mt-1 text-[var(--md-sys-color-on-surface-variant)]">
                  {[project.projectType, project.year ? String(project.year) : null]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="md-icon-button -mr-2 -mt-2"
              >
                <MaterialIcon name="close" size={24} />
              </button>
            </div>

            <div className="md-dialog__body grid gap-5 md:grid-cols-[1.1fr_0.9fr]">
              <div className="relative min-h-[220px] overflow-hidden rounded-[12px] bg-[var(--md-sys-color-surface-container-low)] sm:min-h-[320px]">
                {project.image ? (
                  <Image
                    src={project.image}
                    alt={project.title}
                    fill
                    className="object-contain p-4"
                    sizes="(max-width: 768px) 100vw, 55vw"
                    priority
                  />
                ) : null}
              </div>
              <div className="flex min-w-0 flex-col gap-4">
                <p className="md-body-medium leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                  {project.description}
                </p>
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {tags.map((tag) => (
                      <span key={tag} className="md-chip md-chip--tonal">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="md-dialog__actions">
              {project.demoUrl && (
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="md-btn md-btn--filled"
                >
                  Live demo <MaterialIcon name="arrow_outward" size={16} />
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="md-btn md-btn--outlined"
                >
                  GitHub <MaterialIcon name="arrow_outward" size={16} />
                </a>
              )}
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
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const reduce = !!useReducedMotion();
  const safeHighlights = Array.isArray(highlights) ? highlights : [];
  const safeArchive = Array.isArray(archive) ? archive : [];

  const openProject = (project: Project) => {
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    setActiveProject(project);
  };
  const closeProject = () => {
    setActiveProject(null);
    window.setTimeout(() => lastFocusedRef.current?.focus?.(), 0);
  };

  return (
    <div className="md-page">
      {/* ============================= HERO ============================= */}
      <section className="relative overflow-hidden pt-6 pb-8 sm:pt-10" aria-label="Projects">
        <HeroShapes variant="projects" />
        <Reveal className="relative">
          <p className="md-label-large md-text-primary inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[var(--md-sys-color-tertiary)]" aria-hidden="true" />
            Portfolio
          </p>
          <h1 className="md-display-large mt-4 max-w-4xl">
            Work that holds up in the real world
          </h1>
          <p className="md-body-large md-text-variant mt-5 max-w-2xl">
            A closer look at the projects I&apos;ve built, with the{" "}
            <span className="text-[var(--md-sys-color-primary)]">full collection</span> to explore.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <span className="md-chip md-chip--tonal">{totalCount} projects</span>
            {safeHighlights.length ? (
              <span className="md-chip md-chip--assist">
                {safeHighlights.length} highlighted
              </span>
            ) : null}
          </div>
        </Reveal>
      </section>

      {/* =========================== HIGHLIGHTS ======================== */}
      {safeHighlights.length > 0 && (
        <section aria-label="Highlighted projects">
          {safeHighlights.map((project, index) => {
            const reverse = index % 2 === 1;
            const tags = Array.isArray(project.tags) ? project.tags : [];
            const media = (
              <div className="md-media-zoom relative aspect-[16/10] overflow-hidden rounded-[28px] bg-[var(--md-sys-color-surface-container-high)]">
                {project.image ? (
                  <Image
                    src={project.image}
                    alt={project.title}
                    fill
                    priority={index === 0}
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 58vw"
                  />
                ) : null}
                <span className="md-label-large absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--md-sys-color-surface-container-lowest)] text-[var(--md-sys-color-on-surface)] shadow-[var(--md-sys-elevation-level1)]">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
            );
            return (
              <Reveal key={project.id} delay={Math.min(index * 0.05, 0.1)}>
                <article className="group grid gap-6 py-8 sm:py-10 lg:grid-cols-12 lg:items-center">
                  <div
                    className={`lg:col-span-7 ${reverse ? "lg:order-2" : ""}`}
                  >
                    {index === 0 ? (
                      <GlareCard className="rounded-[28px]">{media}</GlareCard>
                    ) : (
                      media
                    )}
                  </div>

                  <div className={`min-w-0 lg:col-span-5 ${reverse ? "lg:order-1" : ""}`}>
                    <div className="flex flex-wrap gap-2">
                      {project.projectType ? (
                        <span className="md-badge md-badge--primary">{project.projectType}</span>
                      ) : null}
                      {project.year ? (
                        <span className="md-badge md-badge--neutral">{project.year}</span>
                      ) : null}
                    </div>
                    <h2 className="md-headline-large mt-3">{project.title}</h2>
                    <p className="md-body-medium mt-2 text-[var(--md-sys-color-on-surface-variant)]">
                      {shortDescription(project.description)}
                    </p>
                    {tags.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {tags.slice(0, 8).map((tag) => (
                          <span key={tag} className="md-chip md-chip--tonal">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="mt-5 flex flex-wrap items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openProject(project)}
                        className="md-btn md-btn--filled"
                      >
                        Details
                      </button>
                      {project.demoUrl && (
                        <a
                          href={project.demoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="md-btn md-btn--text"
                        >
                          Live demo <MaterialIcon name="arrow_outward" size={16} />
                        </a>
                      )}
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="md-btn md-btn--text"
                        >
                          GitHub <MaterialIcon name="arrow_outward" size={16} />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </section>
      )}

      {/* ============================ ARCHIVE ========================== */}
      {safeArchive.length > 0 && (
        <section className="md-section" aria-label="The archive">
          <div className="md-section-head">
            <h2 className="md-headline-medium">The archive</h2>
            <p className="md-label-medium text-[var(--md-sys-color-on-surface-variant)]">
              {safeArchive.length} projects
            </p>
          </div>
          <Reveal>
            <div className="md-card md-card--outlined overflow-hidden rounded-[24px]">
              {safeArchive.map((project, index) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => openProject(project)}
                  className={`flex w-full items-center gap-4 p-4 text-left transition-colors hover:bg-[color-mix(in_srgb,var(--md-sys-color-on-surface)_8%,transparent)] ${
                    index > 0 ? "border-t border-[var(--md-sys-color-outline-variant)]" : ""
                  }`}
                  aria-label={`Open details: ${project.title}`}
                >
                  <span className="relative h-14 w-20 shrink-0 overflow-hidden rounded-[8px] bg-[var(--md-sys-color-surface-container-high)]">
                    {project.image ? (
                      <Image
                        src={project.image}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="80px"
                      />
                    ) : null}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="md-title-medium block truncate">{project.title}</span>
                    <span className="md-body-small block text-[var(--md-sys-color-on-surface-variant)]">
                      {[project.projectType, project.year ? String(project.year) : null]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </span>
                  <MaterialIcon
                    name="chevron_right"
                    size={22}
                    className="shrink-0 text-[var(--md-sys-color-on-surface-variant)]"
                  />
                </button>
              ))}
            </div>
          </Reveal>
        </section>
      )}

      {totalCount === 0 ? (
        <section className="md-section" aria-label="No projects">
          <div className="md-card md-card--outlined flex flex-col items-center gap-3 rounded-[24px] p-10 text-center">
            <MaterialIcon name="folder_off" size={40} className="text-[var(--md-sys-color-primary)]" />
            <p className="md-title-medium">No projects to show yet</p>
            <p className="md-body-medium max-w-sm text-[var(--md-sys-color-on-surface-variant)]">
              New work will appear here as it ships. In the meantime, the experience page covers
              what I&apos;ve been building.
            </p>
          </div>
        </section>
      ) : null}

      <PageFlowFooter currentHref="/project" />

      <AnimatePresence>
        {activeProject ? (
          <ProjectDialog
            project={activeProject}
            onClose={closeProject}
            dialogRef={dialogRef}
            closeRef={closeRef}
            reduce={reduce}
          />
        ) : null}
      </AnimatePresence>
    </div>
  );
}
