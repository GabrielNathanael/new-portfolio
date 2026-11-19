import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Gabriel Nathanael Purba — Software Engineer, available for opportunities and collaborations.",
  alternates: { canonical: "https://www.gabrielnathanael.site/contact" },
  openGraph: {
    title: "Contact - Gabriel Nathanael Purba",
    description: "Get in touch with Gabriel Nathanael Purba — Software Engineer.",
    url: "https://www.gabrielnathanael.site/contact",
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

