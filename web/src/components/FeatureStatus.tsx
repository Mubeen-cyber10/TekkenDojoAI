"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import FighterIdle from "./FighterIdle";

/**
 * Modal shown after a valid submit on features that need the backend.
 * mode="dev"   -> progress bar then "This feature is under development"
 * mode="soon"  -> scanning loader then "This feature is coming soon"
 */
export default function FeatureStatus({ open, onClose, mode = "dev", title }: { open: boolean; onClose: () => void; mode?: "dev" | "soon"; title?: string }) {
  const [pct, setPct] = useState(0);
  const [done, setDone] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) { setPct(0); setDone(false); return; }
    let p = 0;
    const id = setInterval(() => {
      p = Math.min(100, p + 4 + Math.random() * 9); setPct(p);
      if (p >= 100) { clearInterval(id); setTimeout(() => setDone(true), 250); }
    }, 110);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => { clearInterval(id); window.removeEventListener("keydown", esc); };
  }, [open, onClose]);
  useEffect(() => { if (done) closeRef.current?.focus(); }, [done]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          role="dialog" aria-modal="true" aria-labelledby="fs-title">
          <motion.div className="panel panel-edge w-full max-w-lg p-8 text-center"
            initial={{ scale: 0.92, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0 }}>
            <div className="flex justify-center"><FighterIdle size={110} pose={done ? "idle" : "punch"} /></div>
            {!done ? (
              <>
                <p id="fs-title" className="mt-4 font-display text-3xl">{mode === "dev" ? "Processing request" : "Scanning the archive"}</p>
                {mode === "soon" && (
                  <div className="relative mx-auto mt-4 h-20 w-full overflow-hidden border border-white/10 bg-ink" aria-hidden="true">
                    <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(235,228,216,.08) 0 1px, transparent 1px 8px)" }} />
                    <motion.div className="absolute inset-y-0 w-1/4 bg-gradient-to-r from-transparent via-ember/40 to-transparent"
                      animate={{ x: ["-100%", "400%"] }} transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }} />
                  </div>
                )}
                <div className="mt-5 hbar !h-4" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)} aria-label="Progress"><span style={{ width: `${pct}%` }} /></div>
                <p className="mt-2 font-cond uppercase tracking-widest text-muted">{Math.round(pct)}%</p>
              </>
            ) : (
              <>
                <span className="slash-tag mt-4"><span>{mode === "dev" ? "Under development" : "Coming soon"}</span></span>
                <p id="fs-title" className="mt-3 font-display text-3xl">
                  {mode === "dev" ? "This feature is under development" : "This feature is coming soon"}
                </p>
                <p className="mt-2 text-muted">
                  {title ? `"${title}" ` : ""}Your input was valid. Real results appear when the analysis backend and trained model are connected.
                </p>
                <button ref={closeRef} className="btn btn-primary mt-6" onClick={onClose}>Back to the form</button>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
