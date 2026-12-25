"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  animate,
  useInView,
  useReducedMotion,
} from "framer-motion";
import type { Project, Experience, Certificate, Profile } from "@/lib/contentful/types";
import { techStack, techCategories, categoryOrder } from "@/lib/data/techstack";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import Aurora from "@/components/ui/Aurora";
import { Meteors } from "@/components/ui/Meteors";
import { Reveal } from "@/components/motion/Reveal";

type Totals = { projects: number; experiences: number; certificates: number };

type Props = {
  projects: Project[];
  experiences: Experience[];
  certificates: Certificate[];
  profile: Profile | null;
  totals: Totals;
};

function formatPeriod(exp?: Experience) {
  if (!exp) return "";
  const start = exp.startDate ? new Date(exp.startDate).getFullYear() : "";
  const end = exp.iscurrent ? "Present" : exp.endDate ? new Date(exp.endDate).getFullYear() : "";
  if (start && end) return `${start} — ${end}`;
  return String(start || end || "");
}

/** Counts up once the figure scrolls into view (M3 standard easing). */
function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10%" });
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      setDisplay(value);
      return;
    }
    const controls = animate(0, value, {
      duration: 0.9,
      ease: [0.2, 0, 0, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [inView, value, reduce]);

  return <span ref={ref}>{display}</span>;
}

export default function HomeExperience({ projects, experiences, certificates, profile, totals }: Props) {
  const reduce = !!useReducedMotion();
  const current = experiences.find((e) => e.iscurrent) || experiences[0];
  const [lead, second] = projects;

  const stats = [
    {
      value: totals.projects,
      label: "Projects shipped",
      icon: "folder_open",
      tint:
        "bg-[var(--md-ext-color-sky-container)] text-[var(--md-ext-color-on-sky-container)]",
    },
    {
      value: totals.experiences,
      label: "Roles so far",
      icon: "work",
      tint:
        "bg-[var(--md-ext-color-mint-container)] text-[var(--md-ext-color-on-mint-container)]",
    },
    {
      value: totals.certificates,
      label: "Certificates earned",
      icon: "workspace_premium",
      tint:
        "bg-[var(--md-ext-color-sun-container)] text-[var(--md-ext-color-on-sun-container)]",
    },
  ];

  return (
    <div className="md-page">
      {/* ============================== HERO ============================== */}
      <section className="pt-4 sm:pt-6" aria-label="Introduction">
        <div className="md-hero-canvas p-6 sm:p-10 lg:p-14">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[60%]" aria-hidden="true">
            <Aurora
              colorStops={["#0B57D0", "#FAD2CF", "#C4EED0"]}
              amplitude={1}
              blend={0.5}
              speed={0.55}
              height={0.5}
              glow={0.5}
              opacity={0.45}
              lightMode
              paused={reduce}
            />
          </div>
          {/* Expressive shape layers */}
          <div
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
          >
            <span
              className="md-shape md-shape--circle md-enter-pop -right-10 -top-16 h-40 w-40 bg-[var(--md-ext-color-sun-container)] sm:-right-[60px] sm:-top-[70px] sm:h-[230px] sm:w-[230px]"
              style={{ animationDelay: "200ms" }}
            />
            <span
              className="md-shape md-shape--pill md-enter-pop h-[30px] w-[76px] -rotate-[14deg] bg-[var(--md-ext-color-coral-container)] left-4 top-3 sm:h-[38px] sm:w-[96px] md:left-[48%] md:top-[8%]"
              style={{ animationDelay: "400ms" }}
            />
            <span
              className="md-shape md-shape--circle md-enter-pop h-10 w-10 bg-[var(--md-sys-color-secondary-container)] bottom-4 left-4 sm:h-14 sm:w-14 sm:bottom-[10%] sm:left-[38%]"
              style={{ animationDelay: "480ms" }}
            />
          </div>

          <div className="relative grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="min-w-0 lg:col-span-7">
              <p className="md-label-large md-enter-up inline-flex flex-wrap items-center gap-2">
                <span className="md-dot--live h-2 w-2 rounded-full bg-[var(--md-sys-color-tertiary)]" aria-hidden="true" />
                Software Engineer
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <MaterialIcon name="location_on" size={16} /> Indonesia
                </span>
              </p>

              <h1 className="md-display-large mt-4 md-text-balance">
                {["Gabriel", "Nathanael", "Purba"].map((word, index) => (
                  <span
                    key={word}
                    className="md-enter-up inline-block"
                    style={{ animationDelay: `${120 + index * 70}ms` }}
                  >
                    {word}
                    {index < 2 ? "\u00A0" : ""}
                  </span>
                ))}
              </h1>

              <p
                className="md-body-large md-enter-up mt-5 max-w-[48ch] text-[color-mix(in_srgb,var(--md-sys-color-on-primary-container)_88%,transparent)]"
                style={{ animationDelay: "340ms" }}
              >
                Full-stack engineer building{" "}
                <span className="font-medium text-[var(--md-sys-color-primary)]">
                  thoughtful digital products
                </span>{" "}
                — from clear interfaces to reliable systems, including AI-powered experiences.
              </p>

              <div
                className="md-enter-up mt-8 flex flex-col gap-3 sm:flex-row"
                style={{ animationDelay: "420ms" }}
              >
                <Link href="/project" className="md-btn md-btn--filled">
                  Explore the work <MaterialIcon name="arrow_forward" size={18} />
                </Link>
                <Link href="/contact" className="md-btn md-btn--contrast">
                  Start a conversation <MaterialIcon name="mail" size={18} />
                </Link>
              </div>

              <ul className="md-enter-up mt-7 flex flex-wrap gap-2" style={{ animationDelay: "500ms" }}>
                <li className="md-chip md-chip--on-color">
                  <MaterialIcon name="check_circle" size={16} /> Open to opportunities
                </li>
              </ul>
            </div>

            <div className="lg:col-span-5">
              <div className="md-enter-pop" style={{ animationDelay: "200ms" }}>
                {profile?.photo ? (
                  <div className="group relative mx-auto w-full max-w-[240px] sm:max-w-[360px]">
                    <div className="md-media-zoom relative aspect-[4/5] overflow-hidden rounded-[28px] bg-[var(--md-sys-color-surface-container-high)] ring-8 ring-[var(--md-sys-color-surface-container-lowest)] sm:aspect-square sm:rounded-full">
                      <Image
                        src={profile.photo}
                        alt="Portrait of Gabriel Nathanael Purba"
                        fill
                        priority
                        sizes="(min-width: 1024px) 360px, 80vw"
                        className="object-cover object-top"
                      />
                    </div>
                    <div
                      className="absolute -bottom-1 right-2 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--md-ext-color-sun-container)] text-[var(--md-ext-color-on-sun-container)] shadow-[var(--md-sys-elevation-level2)]"
                      aria-hidden="true"
                    >
                      <MaterialIcon name="code" size={26} />
                    </div>
                  </div>
                ) : (
                  <div className="relative mx-auto flex aspect-square w-full max-w-[340px] items-center justify-center overflow-hidden rounded-full bg-[var(--md-sys-color-surface-container-lowest)]/60">
                    <MaterialIcon name="code" size={96} className="text-[var(--md-sys-color-primary)]" />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== STATS ============================= */}
      <section className="pt-6 sm:pt-8" aria-label="At a glance">
        <div className="grid gap-4 sm:grid-cols-3">
          {stats.map((stat, index) => (
            <Reveal key={stat.label} delay={index * 50}>
              <div className={`md-stat ${stat.tint}`}>
                <span className="md-stat__icon">
                  <MaterialIcon name={stat.icon} size={24} filled />
                </span>
                <span className="md-stat__value">
                  <CountUp value={stat.value} />
                </span>
                <span className="md-stat__label text-inherit opacity-80">{stat.label}</span>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* =============================== NOW ============================== */}
      {current ? (
        <section className="pt-4" aria-label="Current role">
          <div className="md-card flex flex-col gap-3 rounded-[16px] bg-[var(--md-sys-color-secondary-container)] p-4 text-[var(--md-sys-color-on-secondary-container)] sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)]">
                <MaterialIcon name="work" size={20} />
              </span>
              <div className="min-w-0">
                <p className="md-title-small truncate">
                  {current.position} at {current.company}
                </p>
                <p className="md-body-small truncate opacity-80">
                  {[formatPeriod(current), current.location].filter(Boolean).join(" · ")}
                </p>
              </div>
            </div>
            <Link
              href="/experience"
              className="md-btn md-btn--text shrink-0 text-[var(--md-sys-color-on-secondary-container)]"
            >
              All roles <MaterialIcon name="arrow_forward" size={16} />
            </Link>
          </div>
        </section>
      ) : null}

      {/* ============================== WORK ============================== */}
      <section className="md-section" aria-label="Selected projects">
        <div className="md-section-head">
          <div>
            <p className="md-label-large md-text-primary">Selected work</p>
            <h2 className="md-headline-large mt-1">Projects brought into focus</h2>
          </div>
        </div>

        {lead ? (
          <Reveal>
            <article className="md-card md-card--elevated group grid overflow-hidden rounded-[28px] lg:grid-cols-12">
              <div className="md-card__media md-media-zoom aspect-[16/10] lg:col-span-7 lg:aspect-auto lg:min-h-[420px]">
                {lead.image ? (
                  <Image
                    src={lead.image}
                    alt={lead.title}
                    fill
                    sizes="(min-width: 1024px) 58vw, 100vw"
                    className="object-cover"
                  />
                ) : null}
              </div>
              <div className="relative flex min-w-0 flex-col gap-3 overflow-hidden bg-[var(--md-sys-color-primary-container)] p-6 text-[var(--md-sys-color-on-primary-container)] sm:p-8 lg:col-span-5">
                <div className="relative flex min-w-0 flex-col gap-3">
                  <p className="md-label-medium opacity-80">
                    {[lead.projectType, lead.year].filter(Boolean).join(" · ")}
                  </p>
                  <h3 className="md-headline-small">{lead.title}</h3>
                  <p className="md-body-medium line-clamp-4 opacity-90">
                    {lead.description}
                  </p>
                  {lead.tags?.length ? (
                    <div className="flex flex-wrap gap-1.5">
                      {lead.tags.slice(0, 5).map((tag) => (
                        <span key={tag} className="md-chip md-chip--on-color">
                          {tag}
                        </span>
                      ))}
                    </div>
                  ) : null}
                  <div className="mt-auto flex flex-wrap gap-1 pt-3">
                    {lead.demoUrl ? (
                      <a href={lead.demoUrl} target="_blank" rel="noreferrer" className="md-btn md-btn--contrast">
                        Live demo <MaterialIcon name="arrow_outward" size={16} />
                      </a>
                    ) : null}
                    {lead.githubUrl ? (
                      <a href={lead.githubUrl} target="_blank" rel="noreferrer" className="md-btn md-btn--contrast">
                        Source <MaterialIcon name="arrow_outward" size={16} />
                      </a>
                    ) : null}
                  </div>
                </div>
              </div>
            </article>
          </Reveal>
        ) : null}

        <div className="mt-4 grid gap-4 md:grid-cols-12">
          {second ? (
            <Reveal className="md:col-span-7">
              <article className="md-card group h-full overflow-hidden rounded-[24px] bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]">
                <div className="md-card__media md-media-zoom aspect-[16/9]">
                  {second.image ? (
                    <Image
                      src={second.image}
                      alt={second.title}
                      fill
                      sizes="(min-width: 768px) 58vw, 100vw"
                      className="object-cover"
                    />
                  ) : null}
                </div>
                <div className="md-card__body relative overflow-hidden">
                  <h3 className="md-title-large">{second.title}</h3>
                  <p className="md-card__support line-clamp-2 text-inherit opacity-80">{second.description}</p>
                  {second.tags?.length ? (
                    <div className="flex flex-wrap gap-1.5">
                      {second.tags.slice(0, 4).map((tag) => (
                        <span key={tag} className="md-chip md-chip--on-color">
                          {tag}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              </article>
            </Reveal>
          ) : null}

          <Reveal delay={50} className="md:col-span-5">
            <Link
              href="/project"
              className="md-card md-card--interactive relative flex h-full min-h-[220px] flex-col overflow-hidden rounded-[24px] bg-[var(--md-sys-color-tertiary-container)] p-6 text-[var(--md-sys-color-on-tertiary-container)]"
            >
              <div className="relative flex h-full flex-col justify-between gap-8">
                <div className="flex items-center justify-between gap-3">
                  <span className="md-label-large">The full collection</span>
                  <MaterialIcon name="arrow_outward" size={24} />
                </div>
                <div>
                  <p className="md-headline-medium">Every project, one place</p>
                  <p className="md-body-medium mt-2 opacity-90">
                    Browse the archive with details, demos, and source code.
                  </p>
                </div>
              </div>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ========================== CERTIFICATES ========================= */}
      {certificates.length ? (
        <section className="md-section" aria-label="Certificates">
          <div className="md-section-head">
            <div>
              <p className="md-label-large md-text-primary">Credentials</p>
              <h2 className="md-headline-large mt-1">Verified learning</h2>
            </div>
          </div>

          <Reveal>
            <div className="md-card overflow-hidden rounded-[24px] bg-[var(--md-ext-color-sun-container)] text-[var(--md-ext-color-on-sun-container)]">
              {certificates.map((cert, index) => (
                <div
                  key={cert.id}
                  className={`flex items-center gap-4 p-4 ${
                    index > 0
                      ? "border-t border-[color-mix(in_srgb,var(--md-ext-color-on-sun-container)_20%,transparent)]"
                      : ""
                  }`}
                >
                  <span className="relative h-14 w-20 shrink-0 overflow-hidden rounded-[8px] bg-white">
                    {cert.image ? (
                      <Image
                        src={cert.image}
                        alt=""
                        fill
                        sizes="80px"
                        className="object-contain p-1"
                      />
                    ) : null}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="md-title-small block truncate">{cert.title}</span>
                    <span className="md-body-small block truncate text-inherit opacity-80">
                      {cert.issuer} · {cert.year}
                    </span>
                  </span>
                  <MaterialIcon
                    name="verified"
                    size={20}
                    className="shrink-0 opacity-70"
                  />
                </div>
              ))}
              <div className="border-t border-[color-mix(in_srgb,var(--md-ext-color-on-sun-container)_20%,transparent)] p-2">
                <Link href="/certificates" className="md-btn md-btn--text text-[var(--md-ext-color-on-sun-container)]">
                  The full record <MaterialIcon name="arrow_forward" size={16} />
                </Link>
              </div>
            </div>
          </Reveal>
        </section>
      ) : null}

      {/* ============================== STACK ============================= */}
      <section className="md-section" aria-label="Tech stack">
        <div className="md-section-head">
          <div>
            <p className="md-label-large md-text-primary">Toolbox</p>
            <h2 className="md-headline-large mt-1">Tools & technologies</h2>
          </div>
        </div>

        <Reveal>
          <div className="md-card md-card--outlined overflow-hidden rounded-[24px]">
            {categoryOrder.map((category, index) => {
              const items = techStack.filter((tech) => tech.category === category);
              if (!items.length) return null;
              return (
                <div
                  key={category}
                  className={`grid gap-3 p-5 sm:grid-cols-[160px_1fr] sm:items-center ${
                    index > 0 ? "border-t border-[var(--md-sys-color-outline-variant)]" : ""
                  }`}
                >
                  <p className="md-label-large text-[var(--md-sys-color-on-surface-variant)]">
                    {techCategories[category]}
                  </p>
                  <ul className="flex flex-wrap gap-2">
                    {items.map((tech) => {
                      const Icon = tech.icon;
                      return (
                        <li key={tech.name} className="md-chip">
                          <Icon className="h-4 w-4" />
                          {tech.name}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </Reveal>
      </section>

      {/* =============================== CTA ============================== */}
      <section className="md-section pb-16" aria-label="Get in touch">
        <Reveal>
          <div className="relative overflow-hidden rounded-[32px] bg-[var(--md-sys-color-tertiary-container)] p-6 text-[var(--md-sys-color-on-tertiary-container)] sm:p-10 lg:p-14">
            <Meteors number={24} angle={35} />
            <span
              className="md-shape md-shape--circle bg-[var(--md-ext-color-sun-container)]"
              style={{ width: 200, height: 200, right: -50, top: -60 }}
              aria-hidden="true"
            />
            <span
              className="md-shape md-shape--squircle bg-[var(--md-ext-color-coral-container)]"
              style={{ width: 130, height: 130, right: "22%", bottom: -60 }}
              aria-hidden="true"
            />
            <div className="relative max-w-3xl">
              <p className="md-label-large">Available for opportunities</p>
              <h2 className="md-display-small mt-3">Let&apos;s build something clear and enduring</h2>
              <p className="md-body-large mt-4 max-w-xl opacity-90">
                I&apos;m available for opportunities and collaborations. If you need someone to
                design, build, and ship thoughtful digital products end to end, I&apos;d love to
                hear from you.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/contact" className="md-btn md-btn--on-color">
                  Start a conversation <MaterialIcon name="arrow_forward" size={18} />
                </Link>
                {profile?.resume ? (
                  <a href={profile.resume} target="_blank" rel="noreferrer" className="md-btn md-btn--contrast">
                    View resume <MaterialIcon name="description" size={18} />
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
