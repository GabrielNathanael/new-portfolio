"use client";

import { techStack, techCategories, categoryOrder } from "@/lib/data/techstack";
import { Reveal } from "@/components/motion/Reveal";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

interface TechStackProps {
  variant?: "landing" | "about";
}

const categoryIcons: Record<string, string> = {
  language: "code",
  framework: "widgets",
  database: "database",
  cloud: "cloud",
  tools: "build",
};

const categoryColors = [
  "bg-[var(--md-ext-color-sky-container)] text-[var(--md-ext-color-on-sky-container)]",
  "bg-[var(--md-ext-color-mint-container)] text-[var(--md-ext-color-on-mint-container)]",
  "bg-[var(--md-ext-color-sun-container)] text-[var(--md-ext-color-on-sun-container)]",
  "bg-[var(--md-ext-color-coral-container)] text-[var(--md-ext-color-on-coral-container)]",
  "bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]",
];

/** M3 chips grouped per technology category. */
export function TechStack({ variant = "landing" }: TechStackProps) {
  return (
    <section className="md-section" aria-label="Tools and technologies">
      <div className="md-page">
        <div className="md-section-head">
          <div>
            <p className="md-label-large md-text-primary">Toolbox</p>
            <h2 className="md-headline-large mt-1">Tools I build with</h2>
          </div>
          <MaterialIcon
            name="handyman"
            size={28}
            className="hidden text-[var(--md-sys-color-outline)] sm:block"
          />
        </div>

        <div
          className={
            variant === "about"
              ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
              : "grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
          }
        >
          {categoryOrder.map((category, index) => {
            const items = techStack.filter((tech) => tech.category === category);
            if (!items.length) return null;
            return (
              <Reveal key={category} delay={Math.min(index * 0.04, 0.12)}>
                <div className="md-card md-card--outlined h-full rounded-[24px] p-5">
                  <div className="mb-3 flex items-center gap-3">
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-[12px] ${categoryColors[index % categoryColors.length]}`}
                    >
                      <MaterialIcon name={categoryIcons[category] ?? "category"} size={20} filled />
                    </span>
                    <p className="md-title-medium">{techCategories[category]}</p>
                  </div>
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
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
