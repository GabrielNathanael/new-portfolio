import Link from "next/link";
import { continueLabel, getNextStep } from "@/lib/navigation/flow";

/**
 * Consistent end-of-page continuation block.
 * Primary = next step in the guided cycle; secondary = a quiet return to the
 * opening story (there is no persistent navigation anywhere on the site).
 */
export function PageFlowFooter({ currentHref }: { currentHref: string }) {
  const next = getNextStep(currentHref);
  const label = continueLabel(next);

  return (
    <section
      aria-label="Continue"
      className="container-grid pb-28 pt-4 sm:pb-32"
    >
      <div className="border-t border-[var(--border)] pt-8 sm:pt-10">
        <p className="kicker mb-3">Next</p>
        <div className="grid grid-cols-12 gap-x-6 gap-y-6 items-end">
          <div className="col-span-12 lg:col-span-7">
            <h2 className="display text-[clamp(1.8rem,4vw,3rem)] leading-[1] mb-3">
              {next.href === "/" ? "Start over from the beginning." : `Continue with ${next.label.toLowerCase()}.`}
            </h2>
            <p className="text-[var(--foreground-muted)] text-base sm:text-lg leading-relaxed max-w-xl">
              {next.descriptor}
            </p>
          </div>
          <div className="col-span-12 lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-start gap-4 lg:gap-3 lg:justify-end">
            <Link href={next.href} className="btn btn-accent w-full sm:w-auto lg:w-full justify-center">
              {label} <span aria-hidden="true">↗</span>
            </Link>
            <Link
              href="/"
              className="link-inline inline-flex items-center min-h-[44px] text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
            >
              Back to the opening
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
