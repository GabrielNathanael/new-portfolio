/**
 * PAGE: Certificates
 * Route: /certificates
 * Server Component — ISR every 1 hour
 */
import type { Metadata } from "next";
import { getCertificates } from "@/lib/contentful/api";
import { CertificatesPageClient } from "./CertificatesPageClient";

export const revalidate = 21600;

export const metadata: Metadata = {
  title: "Certificates",
  description: "Professional certifications earned by Gabriel Nathanael Purba including AWS, Google Cloud, and more.",
  alternates: { canonical: "https://www.gabrielnathanael.site/certificates" },
  openGraph: {
    title: "Certificates — Gabriel Nathanael Purba",
    description: "Professional certifications earned by Gabriel Nathanael Purba including AWS, Google Cloud, and more.",
    url: "https://www.gabrielnathanael.site/certificates",
  },
};

export default async function CertificatesPage() {
  const certificates = await getCertificates();
  // Highlighted credentials first (by sort order, then newest), then the rest
  // by newest. The leading items drive the large scenes; no UI label marks
  // them as "featured".
  const sorted = [...certificates].sort((a, b) => {
    if (!!a.highlight !== !!b.highlight) return a.highlight ? -1 : 1;
    if (a.highlight && b.highlight && a.sortOrder !== b.sortOrder) {
      return a.sortOrder - b.sortOrder;
    }
    return Number(b.year) - Number(a.year);
  });
  return <CertificatesPageClient certificates={sorted} />;
}