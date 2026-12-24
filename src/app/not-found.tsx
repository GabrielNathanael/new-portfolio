import Link from "next/link";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

export default function NotFound() {
  return (
    <div className="md-page flex min-h-[70svh] items-center justify-center py-16">
      <div className="md-card md-card--filled flex w-full max-w-xl flex-col items-center gap-3 rounded-[24px] p-8 text-center sm:p-12">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]">
          <MaterialIcon name="search_off" size={28} />
        </span>
        <p className="md-label-large md-text-primary">404</p>
        <h1 className="md-display-small">Page not found</h1>
        <p className="md-body-medium md-text-variant max-w-md">
          The page you&apos;re looking for doesn&apos;t exist, may have moved, or never existed.
        </p>
        <Link href="/" className="md-btn md-btn--filled mt-3">
          Back to home
        </Link>
      </div>
    </div>
  );
}
