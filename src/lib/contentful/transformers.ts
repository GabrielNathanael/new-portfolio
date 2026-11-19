// lib/contentful/transformers.ts
import { Asset, Entry } from "contentful";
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
 * Extract image URL from Contentful Asset
 */
const getImageUrl = (asset: Asset | undefined): string => {
  try {
    const url = (asset as any)?.fields?.file?.url;
    if (typeof url !== "string" || !url) {
      return "https://via.placeholder.com/800x600?text=No+Image";
    }
    return url.startsWith("//") ? `https:${url}` : url;
  } catch {
    return "https://via.placeholder.com/800x600?text=No+Image";
  }
};

/**
 * Extract image dimensions from Contentful Asset
 */
const getImageDimensions = (
  asset: Asset | undefined,
): { width: number; height: number } => {
  try {
    const details = (asset as any)?.fields?.file?.details as
      | { image?: { width: number; height: number } }
      | undefined;
    return {
      width: details?.image?.width ?? 800,
      height: details?.image?.height ?? 600,
    };
  } catch {
    return { width: 800, height: 600 };
  }
};

/**
 * Transform Project Entry -> App Project
 */
export const transformProject = (
  entry: Entry<ProjectSkeleton, undefined, string>,
): Project => {
  const fields = (entry?.fields ?? {}) as Record<string, unknown>;

  const rawTags = fields.tags as Array<Entry<TagSkeleton, undefined, string> | null | undefined> | undefined;
  const tags = Array.isArray(rawTags)
    ? rawTags
        .map((tag) => {
          const name = (tag as any)?.fields?.name;
          return typeof name === "string" ? name : null;
        })
        .filter((t): t is string => Boolean(t))
    : [];

  const imageAsset = fields.image as Asset | undefined;
  const { width: imageWidth, height: imageHeight } = getImageDimensions(imageAsset);
  const yearNum = typeof fields.year === "number" ? fields.year : Number(fields.year);

  return {
    id: entry?.sys?.id ?? "",
    title: typeof fields.title === "string" && fields.title ? fields.title : "Untitled project",
    description: typeof fields.description === "string" ? fields.description : "",
    image: getImageUrl(imageAsset),
    imageWidth,
    imageHeight,
    tags,
    githubUrl: typeof fields.githubUrl === "string" && fields.githubUrl ? fields.githubUrl : null,
    demoUrl: typeof fields.demoUrl === "string" && fields.demoUrl ? fields.demoUrl : null,
    featured: Boolean(fields.featured),
    year: Number.isFinite(yearNum) ? yearNum : new Date().getFullYear(),
    orientation: fields.orientation === "vertical" ? "vertical" : "horizontal",
    projectType: fields.projectType === "Collab" ? "Collab" : "Indie",
    sortOrder: typeof fields.sortOrder === "number" ? fields.sortOrder : 0,
    createdAt: entry?.sys?.createdAt ?? new Date().toISOString(),
  };
};

/**
 * Transform Certificate Entry -> App Certificate
 */
export const transformCertificate = (
  entry: Entry<CertificateSkeleton, undefined, string>,
): Certificate => {
  const fields = (entry?.fields ?? {}) as Record<string, unknown>;
  const yearRaw = fields.year;

  return {
    id: entry?.sys?.id ?? "",
    title: typeof fields.title === "string" && fields.title ? fields.title : "Untitled certificate",
    issuer: typeof fields.issuer === "string" ? fields.issuer : "",
    year: yearRaw != null && yearRaw !== "" ? String(yearRaw) : "",
    image: getImageUrl(fields.image as Asset | undefined),
    sortOrder: typeof fields.sortOrder === "number" ? fields.sortOrder : 0,
    highlight: Boolean(fields.highlight),
  };
};

/**
 * Transform Experience Entry -> App Experience
 */
export const transformExperience = (
  entry: Entry<ExperienceSkeleton, undefined, string>,
): Experience => {
  const fields = (entry?.fields ?? {}) as Record<string, unknown>;

  const formatDate = (date: unknown): string | null => {
    if (typeof date !== "string" || !date) return null;
    const d = new Date(date);
    if (Number.isNaN(d.getTime())) return null;
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    return `${year}-${month}`;
  };

  const parseProjectWebsites = (
    websites: unknown,
  ): Array<{ title: string; url: string }> => {
    if (!Array.isArray(websites)) return [];
    return websites
      .filter((item): item is string => typeof item === "string")
      .map((item) => {
        const [title, url] = item.split("::");
        return {
          title: title?.trim() || "Website",
          url: url?.trim() || "#",
        };
      });
  };

  const employment = fields.employmentType;
  const validEmployment = ["Full-time", "Internship", "Part-time", "Contract", "Freelance"] as const;

  return {
    id: entry?.sys?.id ?? "",
    position: typeof fields.position === "string" && fields.position ? fields.position : "Role",
    company: typeof fields.company === "string" && fields.company ? fields.company : "",
    location: typeof fields.location === "string" ? fields.location : "",
    startDate: formatDate(fields.startDate) || "",
    endDate: formatDate(fields.endDate),
    iscurrent: Boolean(fields.isCurrent),
    employmentType: (validEmployment as readonly string[]).includes(employment as string)
      ? (employment as Experience["employmentType"])
      : "Full-time",
    website: typeof fields.website === "string" && fields.website ? fields.website : undefined,
    description: typeof fields.description === "string" ? fields.description : "",
    technologies: Array.isArray(fields.technologies)
      ? fields.technologies.filter((t): t is string => typeof t === "string")
      : [],
    tools: Array.isArray(fields.tools)
      ? fields.tools.filter((t): t is string => typeof t === "string")
      : undefined,
    responsibilities: Array.isArray(fields.responsibilities)
      ? fields.responsibilities.filter((t): t is string => typeof t === "string")
      : undefined,
    projectWebsite: parseProjectWebsites(fields.projectWebsite),
  };
};

/**
 * Transform Profile Entry -> App Profile
 */
export const transformProfile = (
  entry: Entry<ProfileSkeleton, undefined, string>,
): Profile => {
  const fields = (entry?.fields ?? {}) as Record<string, unknown>;

  const photoUrl = getImageUrl(fields.photo as Asset | undefined);
  const resumeUrl = getImageUrl(fields.resume as Asset | undefined);

  return {
    photo: photoUrl.includes("placeholder.com") ? undefined : photoUrl,
    resume: resumeUrl.includes("placeholder.com") ? undefined : resumeUrl,
  } as unknown as Profile;
};

/**
 * Generate Tag Categories from Tag entries
 */
export const generateTagCategories = (
  tags: Array<Entry<TagSkeleton, undefined, string> | null | undefined>,
): Record<string, string[]> => {
  const categories: Record<string, string[]> = {};
  if (!Array.isArray(tags)) return categories;

  tags.forEach((tag) => {
    const category = (tag as any)?.fields?.category;
    const name = (tag as any)?.fields?.name;
    if (typeof category !== "string" || typeof name !== "string") return;
    if (!category || !name) return;
    if (!categories[category]) categories[category] = [];
    categories[category].push(name);
  });

  Object.keys(categories).forEach((category) => {
    categories[category].sort();
  });

  return categories;
};
