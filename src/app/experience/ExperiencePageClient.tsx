"use client";

import { useMemo } from "react";
import { PageFlowFooter } from "@/components/layout/PageFlowFooter";
import { Reveal } from "@/components/motion/Reveal";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { HeroShapes } from "@/components/ui/HeroShapes";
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
  return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean)));
}

function RoleChips({ exp }: { exp: Experience }) {
  const techAndTools = unique([...(exp.technologies ?? []), ...(exp.tools ?? [])]);
  if (!techAndTools.length) return null;
  return (
    <ul className="mt-3 flex flex-wrap gap-1.5">
      {techAndTools.map((item) => (
        <li key={item} className="md-chip">
          {item}
        </li>
      ))}
    </ul>
  );
}

function RoleLinks({ exp }: { exp: Experience }) {
  if (!exp.website && !exp.projectWebsite?.length) return null;
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-4">
      {exp.website ? (
        <a
          href={exp.website}
          target="_blank"
          rel="noopener noreferrer"
          className="md-link"
        >
          Company site <MaterialIcon name="arrow_outward" size={15} />
        </a>
      ) : null}
      {exp.projectWebsite?.map((project) => (
        <a
          key={`${project.title}-${project.url}`}
          href={project.url}
          target="_blank"
          rel="noopener noreferrer"
          className="md-link"
        >
          {project.title} <MaterialIcon name="arrow_outward" size={15} />
        </a>
      ))}
    </div>
  );
}

export function ExperiencePageClient({ experiences }: Props) {
  const derived = useMemo(() => {
    const currentRoles = experiences.filter((e) => e.iscurrent);
    const pastRoles = experiences.filter((e) => !e.iscurrent);
    return { count: experiences.length, currentRoles, pastRoles };
  }, [experiences]);

  return (
    <div className="md-page">
      {/* ============================= HERO ============================= */}
      <section className="relative overflow-hidden pt-6 pb-8 sm:pt-10" aria-label="Experience">
        <HeroShapes variant="experience" />
        <Reveal className="relative">
          <p className="md-label-large md-text-primary inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[var(--md-sys-color-tertiary)]" aria-hidden="true" />
            Experience
          </p>
          <h1 className="md-display-large mt-4 max-w-4xl">Where I&apos;ve worked</h1>
          <p className="md-body-large md-text-variant mt-5 max-w-2xl">
            My <span className="text-[var(--md-sys-color-primary)]">roles and responsibilities</span>,
            from the most recent back to the start.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <span className="md-chip md-chip--tonal">
              {derived.count} {derived.count === 1 ? "role" : "roles"}
            </span>
          </div>
        </Reveal>
      </section>

      {/* ========================== CURRENT ROLES ======================= */}
      {derived.currentRoles.map((exp) => (
        <Reveal key={exp.id}>
          <article className="md-card md-card--primary mb-4 overflow-hidden rounded-[28px] p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="md-chip md-chip--on-color">
                <MaterialIcon name="check_circle" size={16} filled /> Current
              </span>
              <span className="md-label-medium opacity-80">
                {formatPeriod(exp.startDate, exp.endDate, exp.iscurrent)}
              </span>
            </div>
            <h2 className="md-display-small mt-3 break-words">{exp.company}</h2>
            <p className="md-title-large mt-1">{exp.position}</p>
            <p className="md-body-medium mt-1 opacity-80">
              {[exp.employmentType, exp.location].filter(Boolean).join(" · ")}
            </p>
            {exp.description ? (
              <p className="md-body-medium mt-4 max-w-2xl opacity-90">{exp.description}</p>
            ) : null}
            <RoleChips exp={exp} />
            <div className="mt-4 flex flex-wrap gap-3">
              {exp.website ? (
                <a
                  href={exp.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="md-btn md-btn--contrast"
                >
                  Company site <MaterialIcon name="arrow_outward" size={16} />
                </a>
              ) : null}
            </div>
          </article>
        </Reveal>
      ))}

      {/* ============================ TIMELINE ========================== */}
      {derived.pastRoles.length > 0 ? (
        <section className="md-section-tight" aria-label="Previous roles">
          <div className="md-section-head">
            <h2 className="md-headline-medium">The path so far</h2>
            <p className="md-label-medium text-[var(--md-sys-color-on-surface-variant)]">
              {derived.pastRoles.length} previous {derived.pastRoles.length === 1 ? "role" : "roles"}
            </p>
          </div>

          <div className="md-card md-card--outlined rounded-[24px] px-4 sm:px-6">
            {derived.pastRoles.map((exp) => (
              <Reveal key={exp.id}>
                <div className="md-timeline-item">
                  <p className="md-timeline-date">
                    {yearOf(exp.startDate) ?? "—"}
                    {yearOf(exp.endDate) !== yearOf(exp.startDate) ? (
                      <>
                        <br />
                        {exp.endDate ? yearOf(exp.endDate) : "Present"}
                      </>
                    ) : null}
                  </p>
                  <span className="md-timeline-dot" aria-hidden="true" />
                  <div className="md-timeline-body">
                    <h3 className="md-title-large break-words">{exp.company}</h3>
                    <p className="md-title-small text-[var(--md-sys-color-on-surface-variant)]">
                      {exp.position}
                    </p>
                    <p className="md-body-small mt-1 text-[var(--md-sys-color-on-surface-variant)]">
                      {[formatPeriod(exp.startDate, exp.endDate, exp.iscurrent), exp.employmentType, exp.location]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    {exp.description ? (
                      <p className="md-body-medium mt-3 max-w-2xl text-[var(--md-sys-color-on-surface-variant)]">
                        {exp.description}
                      </p>
                    ) : null}
                    {exp.responsibilities?.length ? (
                      <ul className="mt-3 flex flex-col gap-1.5">
                        {exp.responsibilities.map((item, index) => (
                          <li
                            key={index}
                            className="md-body-medium flex gap-2 text-[var(--md-sys-color-on-surface-variant)]"
                          >
                            <MaterialIcon
                              name="arrow_right"
                              size={16}
                              className="mt-0.5 shrink-0 text-[var(--md-sys-color-primary)]"
                            />
                            {item}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    <RoleChips exp={exp} />
                    <RoleLinks exp={exp} />
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}

      {experiences.length === 0 ? (
        <section className="md-section" aria-label="No experience">
          <div className="md-card md-card--outlined flex flex-col items-center gap-3 rounded-[24px] p-10 text-center">
            <MaterialIcon name="work_off" size={40} className="text-[var(--md-sys-color-primary)]" />
            <p className="md-title-medium">No roles listed yet</p>
            <p className="md-body-medium max-w-sm text-[var(--md-sys-color-on-surface-variant)]">
              Work history will appear here. Meanwhile, the projects page shows what I&apos;ve
              built.
            </p>
          </div>
        </section>
      ) : null}

      <PageFlowFooter currentHref="/experience" />
    </div>
  );
}
