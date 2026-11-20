/**
 * Single source of truth for the guided portfolio flow.
 *
 * Home is an immersive story with quiet, contextual ways to branch deeper —
 * never a directory. Every inner page ends with a "Continue" action that follows
 * this cycle, plus a secondary link back to the opening.
 */

export type FlowStep = {
  id: string;
  href: string;
  label: string;
  descriptor: string;
};

export const FLOW_STEPS: FlowStep[] = [
  {
    id: "home",
    href: "/",
    label: "Home",
    descriptor: "Start here — the directory to everything.",
  },
  {
    id: "about",
    href: "/about",
    label: "About",
    descriptor: "The person behind the work — story, principles, and where things stand now.",
  },
  {
    id: "experience",
    href: "/experience",
    label: "Experience",
    descriptor: "Roles, responsibilities, and the path so far.",
  },
  {
    id: "project",
    href: "/project",
    label: "Projects",
    descriptor: "Featured builds, then the complete archive — every project and its links.",
  },
  {
    id: "certificates",
    href: "/certificates",
    label: "Certificates",
    descriptor: "Verified learning, inspectable one certificate at a time.",
  },
  {
    id: "contact",
    href: "/contact",
    label: "Contact",
    descriptor: "Start a conversation.",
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
