"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Character } from "@/data/characters";
import ArenaBackground from "@/components/ArenaBackground";
import CharacterArt from "@/components/CharacterArt";
import Sparks from "@/components/Sparks";
import { DemoBadge } from "@/components/ui";

/** Arena stage: back smoke/embers, spotlights, character cut-out, foreground sparks (parallax layers). */
export default function DetailHero({ c }: { c: Character }) {
  const back = useRef<HTMLDivElement>(null);
  const mid = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, mx = 0, my = 0;
    const onMove = (e: PointerEvent) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; };
    const loop = () => {
      const sy = window.scrollY;
      if (back.current) back.current.style.transform = `translate3d(${mx * -12}px, ${sy * 0.35 + my * -8}px, 0)`;
      if (mid.current) mid.current.style.transform = `translate3d(${mx * 14}px, ${sy * 0.12}px, 0)`;
      if (front.current) front.current.style.transform = `translate3d(${mx * 30}px, ${sy * -0.1}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", onMove);
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("pointermove", onMove); };
  }, []);

  return (
    <section className="relative min-h-[92svh] overflow-hidden pt-16">
      <div ref={back} className="absolute inset-0 will-change-transform" aria-hidden="true">
        <div className="absolute inset-0" style={{ background: `radial-gradient(60% 50% at 62% 55%, ${c.accent}38, transparent 70%), linear-gradient(180deg,#0b0a0a,#151211 60%,#0b0a0a)` }} />
        {/* spotlights */}
        <div className="absolute -top-20 left-[55%] h-[120%] w-[38%] origin-top -translate-x-1/2 rotate-[8deg] bg-gradient-to-b from-bone/10 to-transparent blur-2xl" />
        <div className="absolute -top-20 left-[75%] h-[110%] w-[22%] origin-top -translate-x-1/2 -rotate-[14deg] bg-gradient-to-b from-ember/10 to-transparent blur-2xl" />
        <ArenaBackground intensity={1} tint={c.accent} />
        {/* arena floor */}
        <div className="absolute inset-x-0 bottom-0 h-[28%]" style={{ background: "linear-gradient(180deg, transparent, rgba(0,0,0,.6)), repeating-linear-gradient(90deg, rgba(235,228,216,.04) 0 1px, transparent 1px 80px)", transform: "perspective(600px) rotateX(55deg)", transformOrigin: "bottom" }} />
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,.8))]" aria-hidden="true" />

      <div className="relative mx-auto grid max-w-7xl items-end gap-6 px-4 md:px-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="order-2 pb-10 lg:order-1 lg:pb-24">
          <Link href="/characters" className="font-cond text-sm font-bold uppercase tracking-widest text-muted hover:text-ember">← Character select</Link>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="slash-tag"><span>{c.archetype}</span></span>
            <span className="border border-white/20 px-2 py-0.5 font-cond text-xs font-bold uppercase tracking-widest">{c.difficulty}</span>
            <DemoBadge />
          </div>
          <h1 className="text-shadow-hard mt-4 text-[clamp(3rem,7vw,6.5rem)] leading-[.9]">{c.name}</h1>
          <p className="mt-3 font-cond text-xl uppercase tracking-wider" style={{ color: c.accent === "#9aa4ae" ? "#c9d0d6" : undefined }}>{c.tagline}</p>
          <p className="mt-4 max-w-lg text-lg text-bone/85">{c.playStyle}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={`/chat?character=${c.id}`} className="btn btn-primary">Analyze with Coaching Chat</Link>
            <Link href={`/counter-strategy?opponent=${c.id}`} className="btn btn-ghost">How to beat {c.name.split(" ")[0]}</Link>
          </div>
        </div>
        <div ref={mid} className="will-change-transform order-1 h-[56vh] min-h-[360px] lg:order-2 lg:h-[84vh]">
          <CharacterArt c={c} variant="full" priority />
        </div>
      </div>
      <div ref={front} className="pointer-events-none absolute inset-0 will-change-transform" aria-hidden="true"><Sparks id={`sp-${c.id}`} density={28} /></div>
      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-ink" aria-hidden="true" />
    </section>
  );
}
