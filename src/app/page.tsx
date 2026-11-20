import type { Metadata } from "next";
import {
  getFeaturedProjects,
  getRecentExperiences,
  getLatestCertificates,
  getProjects,
  getCertificates,
  getExperiences,
  getProfile,
} from "@/lib/contentful/api";
import HomeExperience from "@/components/home/HomeExperience";

export const revalidate = 21600;

export const metadata: Metadata = {
  alternates: { canonical: "https://www.gabrielnathanael.site" },
  openGraph: { url: "https://www.gabrielnathanael.site" },
};

export default async function HomePage() {
  const [
    featuredProjects,
    recentExperiences,
    latestCertificates,
    allProjects,
    allCertificates,
    allExperiences,
    profile,
  ] = await Promise.all([
    getFeaturedProjects(),
    getRecentExperiences(),
    getLatestCertificates(),
    getProjects(),
    getCertificates(),
    getExperiences(),
    getProfile(),
  ]);

  const projectsPool = (featuredProjects.length ? featuredProjects : allProjects).filter((p) => p.image);
  const projects = (projectsPool.length ? projectsPool : (featuredProjects.length ? featuredProjects : allProjects)).slice(0, 2);

  const certsPool = (latestCertificates.length ? latestCertificates : allCertificates).filter((c) => c.image);
  const certificates = (certsPool.length ? certsPool : (latestCertificates.length ? latestCertificates : allCertificates)).slice(0, 2);

  const experiences = (recentExperiences.length ? recentExperiences : allExperiences).slice(0, 2);

  return (
    <HomeExperience
      projects={projects}
      experiences={experiences}
      certificates={certificates}
      profile={profile}
      totals={{
        projects: allProjects.length,
        experiences: allExperiences.length,
        certificates: allCertificates.length,
      }}
    />
  );
}
