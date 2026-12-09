"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import ArenaBackground from "@/components/ArenaBackground";
import FighterStage from "@/components/three/FighterStage";
import Sparks from "@/components/Sparks";
import { DemoBadge } from "@/components/ui";

const PREVIEW = [
  { k: "Punish rate", v: 72 },
  { k: "Low-mix habit", v: 48 },
  { k: "Wall pressure", v: 81 },
];

export default function HomeHero() {
  const root = useRef<HTMLDivElement>(null);
  const bg = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      if (!reduce) {
        gsap.from(".hero-line", { yPercent: 110, opacity: 0, duration: 0.9, stagger: 0.12, ease: "power4.out", delay: 0.2 });
        gsap.from(".hero-fade", { opacity: 0, y: 20, duration: 0.8, stagger: 0.1, delay: 0.6 });
      }
    }, root);
    const onScroll = () => {
      if (reduce || !bg.current) return;
      bg.current.style.transform = `translate3d(0, ${window.scrollY * 0.3}px, 0)`;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { ctx.revert(); window.removeEventListener("scroll", onScroll); };
  }, []);

  return (
    <section ref={root} className="relative min-h-[100svh] overflow-hidden pt-20">
      <div ref={bg} className="absolute inset-0" aria-hidden="true">
        <ArenaBackground intensity={1.1} />
        <div className="absolute inset-x-0 bottom-[18%] h-px bg-gradient-to-r from-transparent via-crimson/40 to-transparent" />
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,.75))]" aria-hidden="true" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 md:px-6 lg:grid-cols-[1.05fr_1fr]">
        <div className="pt-10 lg:pt-0">
          <span className="slash-tag hero-fade"><span>Esports analytics + coaching</span></span>
          <h1 className="mt-5 text-[clamp(3.2rem,8vw,7.2rem)] leading-[.92] text-shadow-hard">
            <span className="block overflow-hidden"><span className="hero-line block">Read the fight.</span></span>
            <span className="block overflow-hidden"><span className="hero-line block text-crimson-hi">Win the next one.</span></span>
          </h1>
          <p className="hero-fade mt-6 max-w-xl text-lg text-bone/85">
            Tekken Dojo AI studies professional match footage to find the patterns that win rounds, then turns them into counter-strategies, game plans and coaching you can use.
          </p>
          <div className="hero-fade mt-8 flex flex-wrap gap-3">
            <Link href="/signup" className="btn btn-primary">Start training</Link>
            <Link href="/characters" className="btn btn-ghost">Choose a fighter</Link>
          </div>
          <div className="hero-fade panel mt-10 max-w-md p-5" aria-label="Analytics preview">
            <div className="flex items-center justify-between">
              <p className="font-cond text-sm font-bold uppercase tracking-widest text-steel">Opponent read: King</p>
              <DemoBadge />
            </div>
            <div className="mt-4 space-y-3">
              {PREVIEW.map((p) => (
                <div key={p.k}>
                  <div className="mb-1 flex justify-between font-cond text-sm font-semibold uppercase tracking-wider"><span>{p.k}</span><span className="text-ember">{p.v}%</span></div>
                  <div className="hbar"><span style={{ width: `${p.v}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="relative h-[52vh] min-h-[380px] lg:h-[78vh]">
          <FighterStage action="showcase" scrollParallax />
          <p className="absolute bottom-2 right-2 font-cond text-xs uppercase tracking-widest text-muted">Original procedural fighter</p>
        </div>
      </div>
      <div className="pointer-events-none absolute inset-0" aria-hidden="true"><Sparks id="hero-sparks" density={36} /></div>
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-ink" aria-hidden="true" />
    </section>
  );
}
