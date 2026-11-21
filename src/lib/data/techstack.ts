/**
 * STATIC DATA: Tech Stack
 * File: src/lib/data/techstack.ts
 */
import {
  SiPython,
  SiPhp,
  SiJavascript,
  SiTypescript,
  SiNextdotjs,
  SiReact,
  SiLaravel,
  SiGooglecloud,
  SiDocker,
  SiMysql,
  SiPostgresql,
  SiGit,
  SiTailwindcss,
  SiNodedotjs,
} from "react-icons/si";
import { Cloud } from "lucide-react";

export interface TechItem {
  name: string;
  category: "language" | "framework" | "cloud" | "database" | "tools";
  icon: React.ComponentType<{ className?: string }>;}

export const techStack: TechItem[] = [
  {
    name: "TypeScript",
    category: "language",
    icon: SiTypescript,
  },
  {
    name: "JavaScript",
    category: "language",
    icon: SiJavascript,
  },
  { name: "PHP", category: "language", icon: SiPhp },
  {
    name: "Python",
    category: "language",
    icon: SiPython,
  },

  {
    name: "Next.js",
    category: "framework",
    icon: SiNextdotjs,
  },
  {
    name: "React",
    category: "framework",
    icon: SiReact,
  },
  {
    name: "Node.js",
    category: "framework",
    icon: SiNodedotjs,
  },
  {
    name: "Tailwind CSS",
    category: "framework",
    icon: SiTailwindcss,
  },
  {
    name: "Laravel",
    category: "framework",
    icon: SiLaravel,
  },

  {
    name: "PostgreSQL",
    category: "database",
    icon: SiPostgresql,
  },
  {
    name: "MySQL",
    category: "database",
    icon: SiMysql,
  },

  { name: "AWS", category: "cloud", icon: Cloud },
  {
    name: "Google Cloud",
    category: "cloud",
    icon: SiGooglecloud,
  },

  { name: "Docker", category: "tools", icon: SiDocker },
  { name: "Git", category: "tools", icon: SiGit },
];

export const techCategories: Record<TechItem["category"], string> = {
  language: "Languages",
  framework: "Frameworks",
  database: "Database",
  cloud: "Cloud",
  tools: "Tools",
};

export const categoryOrder: TechItem["category"][] = [
  "language",
  "framework",
  "database",
  "cloud",
  "tools",
];

