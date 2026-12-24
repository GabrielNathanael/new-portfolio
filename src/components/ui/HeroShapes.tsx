/**
 * Decorative shape cluster for page heroes.
 *
 * Composition rules (M3 Expressive shape language):
 * - one cluster per page, not scattered shapes;
 * - three shapes with a clear size hierarchy (large anchor, medium, small accent);
 * - the shapes deliberately overlap each other so they read as one unit;
 * - the cluster is anchored differently per page and never enters the text zone.
 *
 * Static by design: continuous motion belongs to functional Material elements
 * (progress indicators, the carousel), not decoration. Hidden on small screens.
 */
type HeroShapesVariant = "experience" | "projects" | "contact" | "certificates";

type Cluster = {
  anchor: string;
  shapes: [string, string, string];
};

const CLUSTERS: Record<HeroShapesVariant, Cluster> = {
  // Sun anchor high on the right, mint squircle tucked under it, blue dot on top.
  experience: {
    anchor: "absolute right-[5%] top-[20%] h-28 w-28",
    shapes: [
      "absolute inset-0 rounded-full bg-[var(--md-ext-color-sun-container)]",
      "absolute -bottom-6 -left-7 h-16 w-16 rounded-[20px] bg-[var(--md-ext-color-mint-container)]",
      "absolute -right-2 -top-2 h-7 w-7 rounded-full bg-[var(--md-sys-color-primary-container)]",
    ],
  },
  // Mint circle low on the right, sun squircle overlapping its top edge, coral pill at the base.
  projects: {
    anchor: "absolute right-[4%] bottom-[16%] h-24 w-24",
    shapes: [
      "absolute inset-0 rounded-full bg-[var(--md-ext-color-mint-container)]",
      "absolute -right-7 -top-7 h-14 w-14 rounded-[16px] bg-[var(--md-ext-color-sun-container)]",
      "absolute -bottom-3 -left-9 h-6 w-20 rounded-full bg-[var(--md-ext-color-coral-container)]",
    ],
  },
  // Sun squircle high on the right, coral circle at its lower right, mint pill to the left.
  contact: {
    anchor: "absolute right-[6%] top-[22%] h-24 w-24",
    shapes: [
      "absolute inset-0 rounded-[28px] bg-[var(--md-ext-color-sun-container)]",
      "absolute -bottom-4 -right-5 h-12 w-12 rounded-full bg-[var(--md-ext-color-coral-container)]",
      "absolute -left-11 top-8 h-6 w-16 rounded-full bg-[var(--md-ext-color-mint-container)]",
    ],
  },
  // Sun circle as the anchor, coral squircle catching its lower-left, tiny mint dot above.
  certificates: {
    anchor: "absolute right-[5%] top-[18%] h-28 w-28",
    shapes: [
      "absolute inset-0 rounded-full bg-[var(--md-ext-color-sun-container)]",
      "absolute -bottom-5 -left-6 h-14 w-14 rounded-[16px] bg-[var(--md-ext-color-coral-container)]",
      "absolute -top-3 right-7 h-6 w-6 rounded-full bg-[var(--md-ext-color-mint-container)]",
    ],
  },
};

export function HeroShapes({ variant = "experience" }: { variant?: HeroShapesVariant }) {
  const cluster = CLUSTERS[variant];
  return (
    <div className="pointer-events-none absolute inset-0 hidden xl:block" aria-hidden="true">
      <div className={cluster.anchor}>
        {cluster.shapes.map((className, index) => (
          <span key={index} className={className} />
        ))}
      </div>
    </div>
  );
}
