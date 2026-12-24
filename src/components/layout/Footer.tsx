import Link from "next/link";
import { SiGithub, SiInstagram } from "react-icons/si";
import { FaLinkedinIn } from "react-icons/fa";

const footerLinks = [
  { href: "https://github.com/GabrielNathanael", label: "GitHub", icon: SiGithub },
  { href: "https://linkedin.com/in/gabriel-nathanael-purba", label: "LinkedIn", icon: FaLinkedinIn },
  { href: "https://www.instagram.com/gabrielnathanaelp/", label: "Instagram", icon: SiInstagram },
];

/** Quiet M3 footer: identity on the left, two icon links on the right. */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="md-footer">
      <div className="md-page">
        <div className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:pr-14">
          <div className="flex flex-col gap-0.5">
            <Link
              href="/"
              aria-label="Home — Gabriel Nathanael Purba"
              className="md-title-small w-fit text-[var(--md-sys-color-on-surface)] transition-colors hover:text-[var(--md-sys-color-primary)]"
            >
              Gabriel Nathanael Purba
            </Link>
            <span className="md-label-medium text-[var(--md-sys-color-on-surface-variant)]">
              Software Engineer · {year}
            </span>
          </div>

          <div className="flex items-center gap-1">
            {footerLinks.map(({ href, label, icon: Icon }) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                title={label}
                className="md-icon-button md-icon-button--small"
              >
                <Icon size={18} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
