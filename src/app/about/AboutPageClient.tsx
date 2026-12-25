"use client";

import Image from "next/image";
import Link from "next/link";
import type { Experience } from "@/lib/contentful/types";
import { TechStack } from "@/components/sections/TechStack";
import { PageFlowFooter } from "@/components/layout/PageFlowFooter";
import { Reveal } from "@/components/motion/Reveal";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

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

const valueColors = [
  "bg-[var(--md-ext-color-sky-container)] text-[var(--md-ext-color-on-sky-container)]",
  "bg-[var(--md-ext-color-mint-container)] text-[var(--md-ext-color-on-mint-container)]",
  "bg-[var(--md-ext-color-sun-container)] text-[var(--md-ext-color-on-sun-container)]",
  "bg-[var(--md-ext-color-coral-container)] text-[var(--md-ext-color-on-coral-container)]",
];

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

const facts = [
  {
    icon: "school",
    label: "Education",
    value: "Computer Science, Universitas Pendidikan Ganesha",
    color: "bg-[var(--md-ext-color-sky-container)] text-[var(--md-ext-color-on-sky-container)]",
  },
  {
    icon: "grade",
    label: "GPA",
    value: "3.89",
    color: "bg-[var(--md-ext-color-sun-container)] text-[var(--md-ext-color-on-sun-container)]",
  },
  {
    icon: "location_on",
    label: "Based in",
    value: "Indonesia",
    color: "bg-[var(--md-ext-color-mint-container)] text-[var(--md-ext-color-on-mint-container)]",
  },
];

export function AboutPageClient({ photo, resume, currentJobs }: Props) {
  return (
    <div className="md-page">
      {/* ============================= HERO ============================= */}
      <section className="pt-6 pb-8 sm:pt-10" aria-label="About">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="min-w-0 lg:col-span-7">
            <Reveal>
              <p className="md-label-large md-text-primary inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[var(--md-sys-color-tertiary)]" aria-hidden="true" />
                Profile
              </p>
              <h1 className="md-display-large mt-4">About me</h1>
              <p className="md-body-large md-text-variant mt-5 max-w-[50ch]">
                I&apos;m Gabriel Nathanael Purba — a software engineer focused on building
                clear, reliable digital products end to end.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-2">
                <span className="md-chip md-chip--tertiary">
                  <MaterialIcon name="check_circle" size={16} /> Open to opportunities
                </span>
                <Link href="/experience" className="md-chip md-chip--assist">
                  See my experience <MaterialIcon name="arrow_outward" size={16} />
                </Link>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-5">
            <Reveal delay={0.06}>
                <div className="group relative mx-auto w-full max-w-[340px]">
                <div
                  className="absolute -right-3 -top-3 h-24 w-24 rounded-[24px] bg-[var(--md-ext-color-sun-container)]"
                  style={{ animationDuration: "12s" }}
                  aria-hidden="true"
                />
                <div
                  className="absolute -bottom-4 -left-4 h-20 w-20 rounded-full bg-[var(--md-ext-color-coral-container)]"
                  style={{ animationDuration: "9s" }}
                  aria-hidden="true"
                />
                <div className="md-media-zoom relative aspect-square overflow-hidden rounded-full bg-[var(--md-sys-color-surface-container-high)] ring-8 ring-[var(--md-sys-color-surface)]">
                  {photo ? (
                    <Image
                      src={photo}
                      alt="Portrait of Gabriel Nathanael Purba"
                      fill
                      priority
                      sizes="(max-width: 1024px) 80vw, 340px"
                      className="object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[var(--md-sys-color-on-surface-variant)]">
                      <MaterialIcon name="person" size={72} />
                    </div>
                  )}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* =========================== STATEMENT ========================== */}
      <section className="md-section-tight" aria-label="Approach">
        <Reveal>
          <p className="md-display-small max-w-4xl">
            Build it, understand it, make it simpler
          </p>
        </Reveal>
      </section>

      {/* ========================= ABOUT + FACTS ======================= */}
      <section className="md-section-tight" aria-label="Introduction">
        <div className="grid gap-4 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <div className="md-card md-card--primary h-full rounded-[24px] p-6 sm:p-8">
              <div className="flex flex-col gap-3">
                <p className="md-body-large">
                  I&apos;m a Software Engineer with{" "}
                  <span className="font-medium">1+ year</span>{" "}
                  of experience building software and digital products, and a Computer Science
                  graduate from Universitas Pendidikan Ganesha with a GPA of{" "}
                  <span className="font-medium">3.89</span>.
                </p>
                <p className="md-body-medium opacity-90">
                  I work across the stack using{" "}
                  <span className="font-medium">Next.js</span>{" "}
                  and{" "}
                  <span className="font-medium">Laravel</span>{" "}
                  as my primary frameworks — from database design and APIs to building modern,
                  performant interfaces. I enjoy owning the entire flow of a feature, end to end.
                </p>
                <p className="md-body-medium opacity-90">
                  I also integrate{" "}
                  <span className="font-medium">AI</span> into
                  applications, and outside of work I explore cloud and DevOps fundamentals through
                  hands-on projects with AWS and GCP.
                </p>
              </div>
              {resume ? (
                <a
                  href={resume}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="md-btn md-btn--on-color mt-5"
                >
                  <MaterialIcon name="description" size={18} /> View resume
                </a>
              ) : null}
            </div>
          </Reveal>

          <div className="flex flex-col gap-4 lg:col-span-5">
            {facts.map((fact, index) => (
              <Reveal key={fact.label} delay={0.04 + index * 0.04}>
                <div className="md-card md-card--outlined flex items-center gap-4 rounded-[16px] p-4">
                  <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] ${fact.color}`}>
                    <MaterialIcon name={fact.icon} size={24} filled />
                  </span>
                  <div className="min-w-0">
                    <p className="md-label-medium text-[var(--md-sys-color-on-surface-variant)]">
                      {fact.label}
                    </p>
                    <p className="md-title-medium break-words">{fact.value}</p>
                  </div>
                </div>
              </Reveal>
            ))}

            {currentJobs.length > 0 && (
              <Reveal delay={0.16}>
                <div className="md-card md-card--outlined rounded-[16px] p-4">
                  <p className="md-label-large md-text-primary mb-3">Now</p>
                  <ul className="flex flex-col gap-4">
                    {currentJobs.map((job) => (
                      <li key={job.id} className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]">
                          <MaterialIcon name="work" size={18} />
                        </span>
                        <div className="min-w-0">
                          <p className="md-title-small break-words">{job.position}</p>
                          <p className="md-body-small text-[var(--md-sys-color-on-surface-variant)]">
                            {job.company}
                            {job.location ? ` · ${job.location}` : ""} · {formatPeriod(job)}
                          </p>
                          {job.website ? (
                            <a
                              href={job.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="md-link !min-h-0 !text-xs"
                            >
                              Company site <MaterialIcon name="arrow_outward" size={13} />
                            </a>
                          ) : null}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            )}
          </div>
        </div>
      </section>

      {/* ========================== PRINCIPLES ========================= */}
      <section className="md-section-tight" aria-labelledby="philosophy-heading">
        <div className="md-section-head">
          <div>
            <p className="md-label-large md-text-primary">Principles</p>
            <h2 id="philosophy-heading" className="md-headline-large mt-1">
              How I think about work
            </h2>
          </div>
          <p className="md-body-medium max-w-sm text-[var(--md-sys-color-on-surface-variant)] md:text-right">
            How I learn, build, and ship. Simple habits, sharpened by real projects.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-fr">
          {values.map((value, index) => (
            <Reveal
              key={value.title}
              delay={Math.min(index * 0.04, 0.12)}
              className={
                ["lg:col-span-2 lg:row-span-2", "lg:col-span-2", "", ""][index] ?? ""
              }
            >
              <div className={`md-card relative h-full overflow-hidden rounded-[24px] p-5 sm:p-6 ${valueColors[index % valueColors.length]}`}>
                <span className="md-label-large flex h-10 w-10 items-center justify-center rounded-full bg-[color-mix(in_srgb,#FFFFFF_70%,transparent)]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="md-title-large mt-4">{value.title}</h3>
                <p className="md-body-medium mt-2 text-inherit opacity-85">
                  {value.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============================ TOOLS ============================ */}
      <TechStack variant="about" />

      <PageFlowFooter currentHref="/about" />
    </div>
  );
}
