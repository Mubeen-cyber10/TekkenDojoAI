"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import ArenaBackground from "@/components/ArenaBackground";

export default function ComingSoon() {
  const [scan, setScan] = useState(true);
  useEffect(() => { const id = setTimeout(() => setScan(false), 2200); return () => clearTimeout(id); }, []);
  return (
    <section className="relative flex min-h-[100svh] items-center justify-center overflow-hidden px-4 pt-20">
      <ArenaBackground />
      <div className="panel panel-edge relative w-full max-w-xl p-8 text-center md:p-12">
        {scan ? (
          <div role="status" aria-live="polite">
            <p className="font-display text-4xl">Searching the archive</p>
            <div className="relative mx-auto mt-6 h-24 overflow-hidden border border-white/10 bg-ink" aria-hidden="true">
              <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(235,228,216,.08) 0 1px, transparent 1px 8px)" }} />
              <motion.div className="absolute inset-y-0 w-1/4 bg-gradient-to-r from-transparent via-ember/40 to-transparent" animate={{ x: ["-100%", "400%"] }} transition={{ repeat: Infinity, duration: 1.1, ease: "linear" }} />
            </div>
            <p className="mt-4 font-cond uppercase tracking-[.3em] text-muted">Scanning modules…</p>
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            <span className="slash-tag"><span>Coming soon</span></span>
            <h1 className="mt-4 text-5xl md:text-6xl">This feature is coming soon</h1>
            <p className="mt-3 text-muted">This module needs live data from the analysis backend. It will unlock in a later build.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/" className="btn btn-primary">Back home</Link>
              <Link href="/characters" className="btn btn-ghost">Browse characters</Link>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
