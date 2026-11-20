/**
 * PAGE: Experience
 * Route: /experience
 * Server Component — ISR every 6 hours
 */
import type { Metadata } from "next";
import { getExperiences } from "@/lib/contentful/api";
import { ExperiencePageClient } from "./ExperiencePageClient";

export const revalidate = 21600;

export const metadata: Metadata = {
  title: "Experience",
  description:
    "Professional experience of Gabriel Nathanael Purba — roles, responsibilities, and projects across teams and freelance work.",
  alternates: { canonical: "https://www.gabrielnathanael.site/experience" },
  openGraph: {
    title: "Experience — Gabriel Nathanael Purba",
    description:
      "Professional experience of Gabriel Nathanael Purba — roles, responsibilities, and projects across teams and freelance work.",
    url: "https://www.gabrielnathanael.site/experience",
  },
};

export default async function ExperiencePage() {
  const experiences = await getExperiences();

  // Most recent first, back to the earliest (truthful chronology, reversed).
  const journey = [...experiences].sort((a, b) => {
    const aStart = a.startDate ? new Date(a.startDate).getTime() : 0;
    const bStart = b.startDate ? new Date(b.startDate).getTime() : 0;
    if (aStart !== bStart) return bStart - aStart;

    const aEnd = a.iscurrent ? Number.POSITIVE_INFINITY : a.endDate ? new Date(a.endDate).getTime() : 0;
    const bEnd = b.iscurrent ? Number.POSITIVE_INFINITY : b.endDate ? new Date(b.endDate).getTime() : 0;
    return bEnd - aEnd;
  });

  return <ExperiencePageClient experiences={journey} />;
}