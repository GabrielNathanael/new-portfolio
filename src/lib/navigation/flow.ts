/**
 * Single source of truth for the guided portfolio flow.
 *
 * Home is an immersive story with quiet, contextual ways to branch deeper —
 * never a directory. Every inner page ends with ONE consolidated closing block:
 * a single statement, a short descriptor, one primary action to the next step,
 * and one quiet link back to the opening.
 */

export type FlowStep = {
  id: string;
  href: string;
  label: string;
  descriptor: string;
  /** The single large closing statement shown on THIS page. */
  closing: string;
};

export const FLOW_STEPS: FlowStep[] = [
  {
    id: "home",
    href: "/",
    label: "Home",
    descriptor: "A story told in scenes — scroll to meet the person, the work, and the ideas behind it.",
    closing: "It starts with the person behind it all.",
  },
  {
    id: "about",
    href: "/about",
    label: "About",
    descriptor: "The person behind the work — story, principles, and where things stand now.",
    closing: "The path that led here is next.",
  },
  {
    id: "experience",
    href: "/experience",
    label: "Experience",
    descriptor: "Roles, responsibilities, and the path so far.",
    closing: "See the projects that came out of these roles.",
  },
  {
    id: "project",
    href: "/project",
    label: "Projects",
    descriptor: "The things I have built, from recent work to earlier experiments.",
    closing: "What I learned along the way is here too.",
  },
  {
    id: "certificates",
    href: "/certificates",
    label: "Certificates",
    descriptor: "Verified learning, inspectable one certificate at a time.",
    closing: "Behind every certificate is a person worth meeting.",
  },
  {
    id: "contact",
    href: "/contact",
    label: "Contact",
    descriptor: "Start a conversation.",
    closing: "That is the whole story — begin again whenever you like.",
  },
];

/** The five destinations shown on the landing hub (home excluded). */
export const HUB_DESTINATIONS = FLOW_STEPS.filter((step) => step.href !== "/");

export function getStep(href: string): FlowStep | undefined {
  return FLOW_STEPS.find((step) => step.href === href);
}

/** Next step in the cycle (wraps contact → home). */
export function getNextStep(href: string): FlowStep {
  const index = FLOW_STEPS.findIndex((step) => step.href === href);
  if (index === -1) return FLOW_STEPS[0];
  return FLOW_STEPS[(index + 1) % FLOW_STEPS.length];
}

/** Primary CTA label for a page's flow footer. */
export function continueLabel(next: FlowStep): string {
  return next.href === "/" ? "Back to Home" : `Continue to ${next.label}`;
}

/**
 * Small secondary links kept from the original closing blocks. Every entry
 * points to a DIFFERENT destination than the page's primary "Continue" button,
 * so the footer never shows two links to the same route.
 */
export const CLOSING_LINKS: Record<string, { href: string; label: string }[]> = {
  "/about": [{ href: "/project", label: "Browse the work" }],
  "/experience": [{ href: "/about", label: "Meet Gabriel" }],
  "/project": [{ href: "/experience", label: "Follow the journey" }],
  "/certificates": [{ href: "/project", label: "Browse the work" }],
  "/contact": [
    { href: "/about", label: "Meet Gabriel" },
    { href: "/project", label: "Browse the work" },
  ],
};
