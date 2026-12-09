"use client";
import { motion, useReducedMotion } from "framer-motion";

/** Slash/wipe page transition on every route change. */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  if (reduce) return <>{children}</>;
  return (
    <>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[90] bg-crimson"
        initial={{ clipPath: "polygon(0 0, 130% 0, 100% 100%, -30% 100%)" }}
        animate={{ clipPath: "polygon(130% 0, 130% 0, 100% 100%, 100% 100%)" }}
        transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[89] bg-ink"
        initial={{ clipPath: "polygon(0 0, 130% 0, 100% 100%, -30% 100%)" }}
        animate={{ clipPath: "polygon(130% 0, 130% 0, 100% 100%, 100% 100%)" }}
        transition={{ duration: 0.55, delay: 0.08, ease: [0.76, 0, 0.24, 1] }}
      />
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.15 }}>
        {children}
      </motion.div>
    </>
  );
}
