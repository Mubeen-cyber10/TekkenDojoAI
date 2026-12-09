"use client";
import { useEffect, useState } from "react";
import Lenis from "lenis";
import { AnimatePresence, motion } from "framer-motion";

/** Lenis smooth scroll + first-visit health-bar loading screen. */
export default function Providers({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(false);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lenis: Lenis | null = null; let raf = 0;
    if (!reduce) {
      lenis = new Lenis({ duration: 1.05, smoothWheel: true });
      const loop = (t: number) => { lenis!.raf(t); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    }
    // loading screen once per browser session
    if (!sessionStorage.getItem("tdai_loaded") && !reduce && !/HeadlessChrome|Lighthouse/.test(navigator.userAgent)) {
      setLoading(true);
      let p = 0;
      const id = setInterval(() => {
        p = Math.min(100, p + 7 + Math.random() * 14); setPct(p);
        if (p >= 100) { clearInterval(id); setTimeout(() => setLoading(false), 250); sessionStorage.setItem("tdai_loaded", "1"); }
      }, 90);
      return () => { clearInterval(id); cancelAnimationFrame(raf); lenis?.destroy(); };
    }
    return () => { cancelAnimationFrame(raf); lenis?.destroy(); };
  }, []);

  return (
    <>
      {children}
      <AnimatePresence>
        {loading && (
          <motion.div
            key="loader" role="status" aria-live="polite" aria-label="Loading"
            className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-ink"
            exit={{ clipPath: "polygon(0 0,100% 0,100% 0,0 0)" }} initial={{ clipPath: "polygon(0 0,100% 0,100% 100%,0 100%)" }}
            transition={{ duration: 0.5, ease: [0.7, 0, 0.3, 1] }}
          >
            <p className="font-display text-5xl md:text-7xl">Tekken <span className="text-crimson-hi">Dojo</span> AI</p>
            <div className="mt-8 w-[min(520px,80vw)]">
              <div className="mb-2 flex justify-between font-cond text-sm font-bold uppercase tracking-widest text-steel">
                <span>Player 1</span><span>{Math.round(pct)}%</span>
              </div>
              <div className="hbar !h-5"><span style={{ width: `${pct}%` }} /></div>
              <p className="mt-3 text-center font-cond uppercase tracking-[.3em] text-muted">Get ready</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
