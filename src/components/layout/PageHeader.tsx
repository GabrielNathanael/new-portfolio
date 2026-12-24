import type { ReactNode } from "react";

/** M3 large header: overline label, headline, supporting text and a meta slot. */
export function PageHeader({
  kicker,
  title,
  lead,
  meta,
}: {
  kicker: string;
  title: ReactNode;
  lead?: ReactNode;
  meta?: ReactNode;
}) {
  return (
    <section className="md-page pt-6 pb-8 sm:pt-10 sm:pb-10">
      <p className="md-label-large md-text-primary">{kicker}</p>
      <h1 className="md-display-small mt-2 max-w-4xl">{title}</h1>
      {lead ? (
        <p className="md-body-large md-text-variant mt-4 max-w-2xl">{lead}</p>
      ) : null}
      {meta ? <div className="mt-6">{meta}</div> : null}
    </section>
  );
}
