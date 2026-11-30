import Link from "next/link";
import {
  CLOSING_LINKS,
  continueLabel,
  getNextStep,
  getStep,
} from "@/lib/navigation/flow";

/**
 * ONE consolidated closing block per page:
 * one statement, one descriptor, ONE primary action, plus the small secondary
 * links that point somewhere OTHER than the primary destination. No duplicate
 * routes, no duplicate headings.
 */
export function PageFlowFooter({ currentHref }: { currentHref: string }) {
  const next = getNextStep(currentHref);
  const current = getStep(currentHref);
  const label = continueLabel(next);

  const secondary = [
    ...(CLOSING_LINKS[currentHref] ?? []).filter(
      (link) => link.href !== next.href && link.href !== "/"
    ),
    ...(next.href === "/"
      ? []
      : [{ href: "/", label: "Back to home" }]),
  ];

  return (
    <section
      aria-label="Continue"
      className="container-grid pb-28 pt-4 sm:pb-32"
    >
      <div className="border-t border-[var(--border)] pt-9 sm:pt-12">
        <div className="grid grid-cols-12 gap-x-6 gap-y-8 items-end">
          <div className="col-span-12 lg:col-span-8">
            <p className="kicker mb-5">Up next — {next.label}</p>
            <h2 className="pull-statement display text-[clamp(1.9rem,4.2vw,3.2rem)] leading-[1.02] tracking-[-0.02em] max-w-3xl">
              {current?.closing ?? next.label}
            </h2>
            <p className="mt-5 text-[var(--foreground-muted)] text-base sm:text-lg leading-relaxed max-w-xl">
              {next.descriptor}
            </p>
          </div>
          <div className="col-span-12 lg:col-span-4 flex flex-col items-start gap-5 lg:items-end">
            <Link href={next.href} className="btn btn-accent min-h-11 w-full sm:w-auto justify-center">
              {label} <span aria-hidden="true">↗</span>
            </Link>
            {secondary.length > 0 ? (
              <div className="flex flex-wrap gap-x-6 gap-y-2 lg:justify-end">
                {secondary.map((link) => (
                  <Link key={link.href} href={link.href} className="explore-pill">
                    {link.label} <span className="explore-arrow" aria-hidden="true">↗</span>
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
