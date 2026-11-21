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
  // Featured first (by sort order, then newest), then the rest by newest.
  // The leading items drive the large editorial scenes; the UI itself never
  // labels any project as "featured".
  const rank = (a: (typeof allProjects)[number], b: (typeof allProjects)[number]) => {
    if (!!a.featured !== !!b.featured) return a.featured ? -1 : 1;
    if (a.featured && b.featured && a.sortOrder !== b.sortOrder) {
      return a.sortOrder - b.sortOrder;
    }
    if (b.year !== a.year) return (b.year || 0) - (a.year || 0);
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  };
  const ordered = [...allProjects].sort(rank);
  const featuredCount = ordered.filter((p) => p.featured).length;
  const sceneCount = featuredCount > 0 ? featuredCount : Math.min(2, ordered.length);
  const highlights = ordered.slice(0, sceneCount);
  const archive = ordered.slice(sceneCount);

  return (
    <ProjectPageClient
      highlights={highlights}
      archive={archive}
      totalCount={allProjects.length}
    />
  );
}