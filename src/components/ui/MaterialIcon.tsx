/**
 * Material Symbols Rounded icon (ligature-based).
 * Loaded once in the root layout from Google Fonts.
 */
export function MaterialIcon({
  name,
  size = 24,
  filled = false,
  className = "",
}: {
  name: string;
  size?: number;
  filled?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`material-symbols-rounded ${filled ? "is-filled" : ""} ${className}`}
      style={{ fontSize: size }}
    >
      {name}
    </span>
  );
}
