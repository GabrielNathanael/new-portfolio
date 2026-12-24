import Link from "next/link";
import {
  CLOSING_LINKS,
  continueLabel,
  getNextStep,
  getStep,
} from "@/lib/navigation/flow";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

/**
 * Closing block per page as a compact M3 card: route line, closing statement,
 * one extended-FAB primary action and inline secondary chips.
 */
export function PageFlowFooter({ currentHref }: { currentHref: string }) {
  const next = getNextStep(currentHref);
  const current = getStep(currentHref);
  const label = continueLabel(next);

  const secondary = [
    ...(CLOSING_LINKS[currentHref] ?? []).filter(
      (link) => link.href !== next.href && link.href !== "/"
    ),
    ...(next.href === "/" ? [] : [{ href: "/", label: "Back to home" }]),
  ];

  return (
    <section aria-label="Continue" className="md-page pt-6 pb-16 sm:pt-10 sm:pb-20">
      <div className="md-card md-card--primary overflow-hidden rounded-[28px] p-5 sm:p-8">
        <div className="md-label-large flex items-center gap-2 opacity-80">
          <span>Up next</span>
          <MaterialIcon name="arrow_forward" size={16} />
          <span>{next.label}</span>
        </div>
        <p className="md-headline-small mt-2 max-w-2xl">{current?.closing ?? next.label}</p>
        <p className="md-body-medium mt-2 max-w-2xl opacity-90">{next.descriptor}</p>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <Link href={next.href} className="md-fab md-fab--extended md-fab--primary shrink-0">
            {label}
            <MaterialIcon name="arrow_forward" size={18} />
          </Link>
          {secondary.map((link) => (
            <Link key={link.href} href={link.href} className="md-chip md-chip--on-color">
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
