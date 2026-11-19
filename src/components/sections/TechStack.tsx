"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { techStack, techCategories, categoryOrder } from "@/lib/data/techstack";

gsap.registerPlugin(ScrollTrigger);

interface TechStackProps {
  variant?: "landing" | "about";
  sectionNumber?: string;
}

export function TechStack({ variant = "landing", sectionNumber = "05" }: TechStackProps) {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".tech-block",
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: { trigger: sectionRef.current, start: "top 82%", once: true },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="section-padding">
      <div className="container-grid">
        <div className="flex items-end justify-between gap-4 mb-8 sm:mb-10 border-b border-[var(--border)] pb-6">
          <div>
            <p className="kicker mb-3">Stack</p>
            <h2 className="display text-[clamp(2rem,4vw,3.2rem)] leading-[0.96]">Tools I build with</h2>
          </div>
          <span className="text-label text-[var(--foreground-faint)] hidden sm:block">{sectionNumber}</span>
        </div>

        <div className={variant === "about" ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10" : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-x-8 gap-y-10"}>
          {categoryOrder.map((cat) => {
            const items = techStack.filter((t) => t.category === cat);
            if (!items.length) return null;
            return (
              <div key={cat} className="tech-block border-t border-[var(--border)] pt-5">
                <p className="text-label text-[var(--accent-strong)] mb-4">{techCategories[cat]}</p>
                <ul className="space-y-3">
                  {items.map((tech) => {
                    const Icon = tech.icon;
                    return (
                      <li key={tech.name} className="group flex items-center gap-3">
                        <span className="inline-flex h-5 w-5 items-center justify-center shrink-0">
                          <Icon className="w-4 h-4 text-[var(--foreground)]" />
                        </span>
                        <span className="text-sm font-medium text-[var(--foreground-muted)] group-hover:text-[var(--foreground)] transition-colors">{tech.name}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
