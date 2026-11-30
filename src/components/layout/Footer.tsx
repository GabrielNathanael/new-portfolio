import Link from "next/link";

const footerLinks = [
  {
    href: "/",
    label: "Home",
    external: false,
  },
  {
    href: "https://github.com/GabrielNathanael",
    label: "GitHub",
    external: true,
  },
  {
    href: "https://linkedin.com/in/gabriel-nathanael-purba",
    label: "LinkedIn",
    external: true,
  },
  {
    href: "mailto:gabrielnathanael81@gmail.com",
    label: "Email",
    external: true,
  },
  {
    href: "https://www.instagram.com/gabrielnathanaelp/",
    label: "Instagram",
    external: true,
  },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border">
      <div className="container-grid">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 py-10">
          {/* Left */}
          <div className="flex flex-col gap-1">
            <Link
              href="/"
              aria-label="Home — Gabriel Nathanael Purba"
              className="font-bold text-sm tracking-tight text-foreground hover:text-accent transition-colors duration-200 w-fit"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Gabriel Nathanael Purba
            </Link>
            <span className="text-label text-[var(--foreground-faint)]">
              Software Engineer — {year}
            </span>
          </div>

          {/* Right */}
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-3 sm:gap-6">
            {footerLinks.map(({ href, label, external }) => (
              <li key={href}>
                <Link
                  href={href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  className="inline-flex min-h-11 items-center text-label text-foreground-muted hover:text-accent transition-colors duration-200"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
