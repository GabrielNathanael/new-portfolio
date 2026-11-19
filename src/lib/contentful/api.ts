// lib/contentful/api.ts
import { contentfulClient } from "./client";
import {
  transformProject,
  transformCertificate,
  transformExperience,
  transformProfile,
  generateTagCategories,
} from "./transformers";
import {
  ProjectSkeleton,
  CertificateSkeleton,
  ExperienceSkeleton,
  TagSkeleton,
  ProfileSkeleton,
  Project,
  Certificate,
  Experience,
  Profile,
} from "./types";

/**
 * Fetch all Projects from Contentful
 */
export async function getProjects(): Promise<Project[]> {
  try {
    const response = await contentfulClient.getEntries<ProjectSkeleton>({
      content_type: "project",
      include: 2,
    });

    return (response.items || []).map(transformProject).sort((a, b) => {
      if (b.year !== a.year) return (b.year || 0) - (a.year || 0);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  } catch (error) {
    console.error("Error fetching projects:", error);
    return [];
  }
}

/**
 * Fetch all Certificates from Contentful
 */
export async function getCertificates(): Promise<Certificate[]> {
  try {
    const response = await contentfulClient.getEntries<CertificateSkeleton>({
      content_type: "certificate",
    });

    return (response.items || [])
      .map(transformCertificate)
      .sort((a, b) => Number(b.year || 0) - Number(a.year || 0));
  } catch (error) {
    console.error("Error fetching certificates:", error);
    return [];
  }
}

/**
 * Fetch all Experiences from Contentful
 */
export async function getExperiences(): Promise<Experience[]> {
  try {
    const response = await contentfulClient.getEntries<ExperienceSkeleton>({
      content_type: "experience",
    });

    return (response.items || []).map(transformExperience);
  } catch (error) {
    console.error("Error fetching experiences:", error);
    return [];
  }
}

/**
 * Fetch all Tags and generate categories
 */
export async function getTagsWithCategories(): Promise<{
  tags: string[];
  categories: Record<string, string[]>;
}> {
  try {
    const response = await contentfulClient.getEntries<TagSkeleton>({
      content_type: "tag",
    });

    const tagEntries = response.items || [];
    const tags = tagEntries
      .map((tag) => (tag as any)?.fields?.name)
      .filter((n): n is string => typeof n === "string" && n.length > 0);
    const categories = generateTagCategories(tagEntries as any);

    return { tags, categories };
  } catch (error) {
    console.error("Error fetching tags:", error);
    return { tags: [], categories: {} };
  }
}

/**
 * Get Featured Projects (for homepage)
 */
export async function getFeaturedProjects(): Promise<Project[]> {
  const projects = await getProjects();
  return projects
    .filter((p) => p.featured)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .slice(0, 3);
}

/**
 * Get Latest Certificates
 */
export async function getLatestCertificates(): Promise<Certificate[]> {
  const certificates = await getCertificates();
  if (certificates.length === 0) return [];

  const sorted = [...certificates].sort(
    (a, b) => Number(b.year) - Number(a.year),
  );
  const highlighted = sorted.filter((c) => c.highlight);
  const nonHighlighted = sorted.filter((c) => !c.highlight);
  const result = [
    ...highlighted,
    ...nonHighlighted.slice(0, Math.max(0, 3 - highlighted.length)),
  ];
  return result.slice(0, 3);
}

/**
 * Get Recent Experiences
 */
export async function getRecentExperiences(): Promise<Experience[]> {
  const experiences = await getExperiences();
  return [...experiences]
    .sort((a, b) => {
      if (a.iscurrent && !b.iscurrent) return -1;
      if (!a.iscurrent && b.iscurrent) return 1;
      return new Date(b.startDate || 0).getTime() - new Date(a.startDate || 0).getTime();
    })
    .slice(0, 3);
}

/**
 * Get Profile
 */
export async function getProfile(): Promise<Profile | null> {
  try {
    const response = await contentfulClient.getEntries<ProfileSkeleton>({
      content_type: "profile",
      limit: 1,
    });
    if (!response.items || response.items.length === 0) return null;
    return transformProfile(response.items[0]);
  } catch (error) {
    console.error("Error fetching profile:", error);
    return null;
  }
}
