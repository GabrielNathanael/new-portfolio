/**
 * PAGE: Projects
 * Route: /project
 * File: src/app/project/page.tsx
 * Server Component — ISR every 1 hour
 */
import type { Metadata } from "next";
import { getProjects } from "@/lib/contentful/api";
import { ProjectPageClient } from "./ProjectPageClient";

export const revalidate = 21600;

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Selected projects and personal work by Gabriel Nathanael Purba, a software engineer building digital products with Next.js, React, and TypeScript.",
  alternates: { canonical: "https://www.gabrielnathanael.site/project" },
  openGraph: {
    title: "Projects — Gabriel Nathanael Purba",
    description:
      "Selected projects and personal work by Gabriel Nathanael Purba, a software engineer building digital products.",
    url: "https://www.gabrielnathanael.site/project",
  },
};

export default async function ProjectPage() {
  const allProjects = await getProjects();
  const featured = allProjects.filter((project) => project.featured);
  const remaining = allProjects.filter((project) => !project.featured);
  const highlights =
    featured.length > 0
      ? featured
      : allProjects.length > 0
        ? [allProjects[0]]
        : [];
  const archive =
    featured.length > 0 ? remaining : allProjects.slice(highlights.length);

  return (
    <ProjectPageClient
      highlights={highlights}
      archive={archive}
      totalCount={allProjects.length}
    />
  );
}