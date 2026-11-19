import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[100svh] flex items-center justify-center px-[var(--gutter)]">
      <div className="relative w-full max-w-3xl overflow-hidden rounded-[28px] border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-raised)_70%,transparent)] p-8 sm:p-12 text-center">
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 h-64 w-64 rounded-full bg-[var(--accent-glow)] blur-3xl" aria-hidden="true" />
        <div className="relative">
          <p className="kicker mb-4">404</p>
          <h1 className="display text-[clamp(3rem,10vw,7rem)] leading-[0.94] mb-4">Page not found</h1>
          <p className="text-[var(--foreground-muted)] text-lg max-w-xl mx-auto mb-8">The page you&apos;re looking for doesn&apos;t exist, may have moved, or never existed.</p>
          <Link href="/" className="btn btn-accent">Back to home</Link>
        </div>
      </div>
    </div>
  );
}
