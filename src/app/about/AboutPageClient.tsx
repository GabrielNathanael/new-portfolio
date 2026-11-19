"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import Link from "next/link";
import { TechStack } from "@/components/sections/TechStack";
import { StatsSection } from "@/components/sections/StatsSection";

gsap.registerPlugin(ScrollTrigger);

interface Props {
  photo: string | null;
  resume: string | null;
  totalProjects: number;
  totalCertificates: number;
  totalExperiences: number;
  currentJobs: import("@/lib/contentful/types").Experience[];
}

const values = [
  { label: "01", title: "Learn by building", body: "The best way to understand something is to build it. Real projects teach what tutorials can't." },
  { label: "02", title: "Code is communication", body: "Clean, readable code is a form of respect — for the next developer, for future-you, and for the product." },
  { label: "03", title: "Ship, then iterate", body: "Perfectionism is a trap. I prefer working software in front of real users over a flawless spec in a drawer." },
  { label: "04", title: "Full stack means ownership", body: "Knowing both ends of the stack means I understand the system as a whole — fewer assumptions, better decisions." },
];

export function AboutPageClient({ photo, resume, totalProjects, totalCertificates, totalExperiences, currentJobs }: Props) {
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".about-reveal", { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: "power3.out" });
      gsap.fromTo(".about-card", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: ".about-body", start: "top 78%", once: true } });
      gsap.fromTo(".value-card", { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: ".values-section", start: "top 80%", once: true } });
    }, pageRef);
    return () => ctx.revert();
  }, []);

  const fallbackPhoto = "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80";

  return (
    <div ref={pageRef} className="page-offset">
      <section className="container-grid pt-8 pb-10 sm:pt-12 sm:pb-14">
        <div className="grid grid-cols-12 gap-6 items-end border-b border-[var(--border)] pb-8 sm:pb-10">
          <div className="col-span-12 lg:col-span-8">
            <h1 className="about-reveal display text-[clamp(2.8rem,7vw,6rem)] leading-[0.96]">
              The person <span className="text-[var(--accent-strong)]">behind</span><br />the work.
            </h1>
          </div>
          <p className="about-reveal col-span-12 lg:col-span-4 text-[var(--foreground-muted)] text-lg leading-relaxed lg:pb-1">
            Software engineer focused on building clear, reliable digital products end to end.
          </p>
        </div>
      </section>

      <section className="about-body container-grid section-padding pt-6 sm:pt-8">
        <div className="grid grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="about-card col-span-12 lg:col-span-4 flex flex-col gap-4">
            <div className="relative overflow-hidden aspect-[3/4] bg-[var(--surface)]">
              <Image src={photo ?? fallbackPhoto} alt="Gabriel Nathanael Purba" fill className="object-cover object-top" sizes="(max-width: 1024px) 100vw, 33vw" />
            </div>
            <div className="flex items-center gap-2.5 pt-1">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--accent)] opacity-50" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[var(--accent)]" />
              </span>
              <span className="text-sm text-[var(--foreground-muted)]">Available for opportunities</span>
            </div>
          </div>

          <div className="about-card col-span-12 lg:col-span-8 flex flex-col">
            <div className="pb-8 sm:pb-10">
              <h2 className="display text-[clamp(1.8rem,3vw,2.6rem)] leading-[0.95] mb-5">Hi, I&apos;m Gabriel.</h2>
              <div className="space-y-4 text-[var(--foreground-muted)] leading-relaxed text-base sm:text-lg max-w-3xl">
                <p>I&apos;m a Software Engineer with <span className="text-[var(--foreground)] font-medium">1+ year</span> of experience building software and digital products, and a Computer Science graduate from Universitas Pendidikan Ganesha.</p>
                <p>I work across the stack using <span className="text-[var(--foreground)] font-medium">Next.js</span> and <span className="text-[var(--foreground)] font-medium">Laravel</span> as my primary frameworks — from database design and APIs to building modern, performant interfaces. I enjoy owning the entire flow of a feature, end to end.</p>
                <p>I also integrate <span className="text-[var(--foreground)] font-medium">AI</span> into applications, and outside of work I explore cloud and DevOps fundamentals through hands-on projects with AWS and GCP.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 min-[380px]:grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-6 border-t border-b border-[var(--border)] py-6 sm:py-8">
              {[
                { label: "GPA", value: "3.89" },
                { label: "Experience", value: "1+ year" },
                { label: "Status", value: "Open to work" },
              ].map((item) => (
                <div key={item.label}>
                  <p className="text-label text-[var(--foreground-faint)] mb-2">{item.label}</p>
                  <p className="text-base sm:text-lg font-medium tracking-[-0.01em] text-[var(--foreground)]">{item.value}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 sm:gap-5 pt-7 sm:pt-8">
              <Link href="/contact" className="btn btn-accent">Get in touch</Link>
              {resume && <a href={resume} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">View resume</a>}
              <Link href="/project" className="link-inline inline-flex items-center min-h-[44px]">See my projects</Link>
            </div>
          </div>
        </div>
      </section>

      <StatsSection totalProjects={totalProjects} totalCertificates={totalCertificates} totalExperiences={totalExperiences} currentJobs={currentJobs} />

      <TechStack variant="about" sectionNumber="Stack" />

      <section className="values-section container-grid section-padding pt-4 pb-16 sm:pb-24">
        <div className="mb-8 sm:mb-10">
          <p className="kicker mb-3">Philosophy</p>
          <h2 className="display text-[clamp(2rem,4vw,3.2rem)] leading-[0.96]">How I think about work</h2>
        </div>
        <div className="border-t border-[var(--border)]">
          {values.map((v) => (
            <div key={v.label} className="value-card grid grid-cols-12 gap-4 sm:gap-6 border-b border-[var(--border)] py-6 sm:py-8">
              <p className="col-span-12 sm:col-span-2 text-label text-[var(--accent-strong)] sm:pt-1">{v.label}</p>
              <div className="col-span-12 sm:col-span-10">
                <h3 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[var(--foreground)] mb-2">{v.title}</h3>
                <p className="text-[var(--foreground-muted)] leading-relaxed max-w-3xl">{v.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
