"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { usePrefersReducedMotion } from "@/components/motion/usePrefersReducedMotion";

interface PageTransitionProps {
  children: React.ReactNode;
}

/**
 * Material 3 "fade through": the outgoing page fades out quickly
 * (standard-accelerate, 90ms), the incoming page fades in slightly slower
 * (standard-decelerate, 210ms).
 *
 * Opacity only, deliberately: a transform on this wrapper would turn every
 * `position: fixed` descendant (dialogs, scrims) into an absolutely positioned
 * child of the transition box.
 */
export function PageTransition({ children }: PageTransitionProps) {
  const pathname = usePathname();
  const reduceMotion = usePrefersReducedMotion();

  if (reduceMotion) {
    return <>{children}</>;
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.21, ease: [0, 0, 0, 1] } }}
        exit={{ opacity: 0, transition: { duration: 0.09, ease: [0.3, 0, 1, 1] } }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
