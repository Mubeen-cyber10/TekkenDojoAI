"use client";
import { AnimatePresence, motion } from "framer-motion";
import ArenaBackground from "../ArenaBackground";
import FighterStage from "../three/FighterStage";
import GlassShatter from "../GlassShatter";
import type { FighterAction } from "../three/Fighter3D";

/**
 * Two-column auth layout: fighter on a lit stage + the form.
 * phase: "form" | "punch" | "shatter" | "open"
 */
export default function AuthShell({
  title, kicker, children, action, phase, onImpact, onShatterDone, admin = false,
}: {
  title: string; kicker: string; children: React.ReactNode;
  action: FighterAction; phase: "form" | "punch" | "shatter" | "open";
  onImpact?: () => void; onShatterDone?: () => void; admin?: boolean;
}) {
  return (
    <section className="relative min-h-[100svh] overflow-hidden pt-20" data-phase={phase}>
      <ArenaBackground intensity={0.8} tint={admin ? "#a8842f" : "#b3122e"} />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,.8))]" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-6 px-4 pb-16 md:px-6 lg:grid-cols-2">
        <div className="relative order-2 h-[320px] md:h-[440px] lg:order-1 lg:h-[620px]">
          <FighterStage action={action} onImpact={onImpact} force3D />
          <p className="absolute bottom-2 left-0 right-0 text-center font-cond text-xs uppercase tracking-widest text-muted">Your sparring partner</p>
        </div>
        <div className="order-1 lg:order-2">
          <AnimatePresence mode="wait">
            {(phase === "form" || phase === "punch") && (
              <motion.div key="form" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.35 }}
                className="panel panel-edge p-6 md:p-8">
                <span className="slash-tag"><span>{kicker}</span></span>
                <h1 className="mt-3 text-5xl md:text-6xl">{title}</h1>
                <div className="mt-6">{children}</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <GlassShatter active={phase === "shatter"} onDone={onShatterDone} />
      {phase === "open" && (
        <>
          <motion.div aria-hidden="true" className="fixed inset-y-0 left-0 z-[140] w-1/2 bg-ink border-r-2 border-crimson" initial={{ x: 0 }} animate={{ x: "-100%" }} transition={{ duration: 0.9, delay: 0.5, ease: [0.7, 0, 0.3, 1] }} />
          <motion.div aria-hidden="true" className="fixed inset-y-0 right-0 z-[140] w-1/2 bg-ink border-l-2 border-crimson" initial={{ x: 0 }} animate={{ x: "100%" }} transition={{ duration: 0.9, delay: 0.5, ease: [0.7, 0, 0.3, 1] }} />
          <motion.p role="status" className="fixed inset-0 z-[141] flex items-center justify-center font-display text-5xl md:text-7xl" initial={{ opacity: 0, scale: 1.2 }} animate={{ opacity: [0, 1, 0], scale: 1 }} transition={{ duration: 1.1 }}>
            Ready. <span className="ml-3 text-crimson-hi">Fight!</span>
          </motion.p>
        </>
      )}
    </section>
  );
}
