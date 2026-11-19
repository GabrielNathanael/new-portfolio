/**
 * PAGE: Projects
 * Route: /project
 * File: src/app/project/page.tsx
 * Server Component — ISR every 1 hour
 */
import type { Metadata } from "next";
import { getProjects, getTagsWithCategories } from "@/lib/contentful/api";
import { ProjectPageClient } from "./ProjectPageClient";

export const revalidate = 21600;

export const metadata: Metadata = {
  title: "Projects",
  description: "Projects and personal work by Gabriel Nathanael Purba — Software Engineer building digital products with Next.js, React, TypeScript, Node.js, and more.",
  alternates: { canonical: "https://www.gabrielnathanael.site/project" },
  openGraph: {
    title: "Projects — Gabriel Nathanael Purba",
    description: "Projects and personal work by Gabriel Nathanael Purba — Software Engineer building digital products.",
    url: "https://www.gabrielnathanael.site/project",
  },
};
export default async function ProjectPage() {
  const [projects, tagData] = await Promise.all([
    getProjects(),
    getTagsWithCategories(),
  ]);

  return (
    <ProjectPageClient
      projects={projects}
      tagCategories={tagData.categories}
    />
  );
}