"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Experience } from "@/lib/contentful/types";

gsap.registerPlugin(ScrollTrigger);

interface StatsSectionProps {
  totalProjects: number;
  totalCertificates: number;
  totalExperiences: number;
  currentJobs: Experience[];
  sectionNumber?: string;
}

function CountUp({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obj = { val: 0 };
    const ctx = gsap.context(() => {
      gsap.to(obj, {
        val: value,
        duration: 1.6,
        ease: "power2.out",
        onUpdate: () => { if (el) el.textContent = Math.round(obj.val) + suffix; },
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
      });
    });
    return () => ctx.revert();
  }, [value, suffix]);
  return <span ref={ref}>0{suffix}</span>;
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "Present";
  const [year, month] = dateStr.split("-");
  const names = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const m = month ? parseInt(month, 10) - 1 : -1;
  return `${m >= 0 ? names[m] : ""} ${year}`.trim();
}

export function StatsSection({ totalProjects, totalCertificates, totalExperiences, currentJobs }: StatsSectionProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const stats = [
    { value: 1, suffix: "+", label: "Years of experience" },
    { value: totalProjects, suffix: "+", label: "Projects built" },
    { value: totalCertificates, suffix: "+", label: "Certificates earned" },
    { value: totalExperiences, suffix: "", label: "Companies worked with" },
  ];

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".stat-card", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: sectionRef.current, start: "top 82%", once: true } });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="section-padding pt-0">
      <div className="container-grid">
        <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-b border-[var(--border)]">
          {stats.map((stat, index) => (
            <div key={stat.label} className={`stat-card py-5 sm:py-7 px-3 min-[380px]:px-4 sm:px-5 lg:px-6 lg:border-r lg:border-[var(--border)] lg:last:border-r-0 ${index < 2 ? "border-b border-[var(--border)] lg:border-b-0" : ""}`}>
              <div className="display text-[clamp(2rem,4vw,3rem)] leading-none text-[var(--foreground)] mb-1.5">
                <CountUp value={stat.value} suffix={stat.suffix} />
              </div>
              <p className="text-sm text-[var(--foreground-muted)] leading-snug">{stat.label}</p>
            </div>
          ))}
        </div>

        {currentJobs.length > 0 && (
          <div className="border-b border-[var(--border)] py-5 sm:py-6 flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex items-center gap-2.5 shrink-0">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--accent)] opacity-50" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[var(--accent)]" />
              </span>
              <span className="text-label text-[var(--foreground-muted)]">Currently at</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {currentJobs.map((job, i) => (
                <span key={job.id} className="flex items-center gap-2 text-sm flex-wrap">
                  {i > 0 && <span className="text-[var(--foreground-faint)]">·</span>}
                  <span className="font-medium text-[var(--foreground)]">{job.company}</span>
                  <span className="text-[var(--foreground-muted)]">{job.position}</span>
                  <span className="text-label text-[var(--foreground-faint)]">{formatDate(job.startDate)} — {formatDate(job.endDate)}</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
