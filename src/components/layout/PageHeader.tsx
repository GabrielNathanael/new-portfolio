import type { ReactNode } from "react";

/**
 * Compact, consistent page header. Replaces oversized decorative heroes.
 * Kicker + readable H1 + one short lead, with optional meta slot.
 */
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
    <section className="container-grid pt-6 sm:pt-10 pb-8 sm:pb-10">
      <div className="border-b border-[var(--border)] pb-8 sm:pb-10">
        <p className="kicker mb-4">{kicker}</p>
        <h1 className="display text-[clamp(2.2rem,5vw,4rem)] leading-[0.98] tracking-[-0.02em] max-w-4xl">
          {title}
        </h1>
        {lead ? (
          <p className="mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-[var(--foreground-muted)]">
            {lead}
          </p>
        ) : null}
        {meta ? <div className="mt-6">{meta}</div> : null}
      </div>
    </section>
  );
}
