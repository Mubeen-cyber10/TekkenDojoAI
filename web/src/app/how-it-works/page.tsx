import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, Section } from "@/components/ui";

export const metadata: Metadata = { title: "How It Works" };

const PIPE = [
  { t: "Ingest footage", d: "Professional match videos (MATCH) and move showcase videos (SHOWCASE) are collected from public sources and logged with creator and patch info." },
  { t: "Cut & label clips", d: "Each video is split into short clips around single moves. Clips are labelled with the move name, then checked." },
  { t: "Detect moves", d: "A trained recognition model reads new footage and predicts which move happens in each clip." },
  { t: "Mine patterns", d: "Sequences of moves become transitions, habits and win conditions per character and per player." },
  { t: "Coach", d: "The chat, counter-strategy and game-plan tools turn those patterns into advice, and always show the evidence tier behind it." },
];
const TIERS = [
  { t: "Pro Player data", c: "border-ember text-ember", d: "Backed by patterns found in professional match footage. Strongest evidence." },
  { t: "Character data", c: "border-gold text-gold", d: "Backed by labelled move clips for that character, but not by match outcomes." },
  { t: "General knowledge", c: "border-steel text-steel", d: "General fighting-game fundamentals, not drawn from our dataset." },
  { t: "Insufficient data", c: "border-crimson-hi text-[#ff9aa5]", d: "Not enough labelled data to answer reliably. We say so instead of guessing." },
];

export default function HowItWorks() {
  return (
    <>
      <PageHeader kicker="How it works" title="From footage to game plan" sub="An honest look at the pipeline behind Tekken Dojo AI and how much to trust each answer." />
      <Section>
        <h2 className="text-4xl">The pipeline</h2>
        <ol className="relative mt-8 space-y-6 border-l-2 border-crimson/50 pl-8">
          {PIPE.map((p, i) => (
            <li key={p.t} className="panel relative p-6">
              <span className="absolute -left-[3.05rem] top-6 flex h-10 w-10 -skew-x-12 items-center justify-center bg-crimson font-display text-xl text-white"><span className="skew-x-12">{i + 1}</span></span>
              <h3 className="text-2xl">{p.t}</h3>
              <p className="mt-1 text-muted">{p.d}</p>
            </li>
          ))}
        </ol>
      </Section>
      <Section className="mt-20">
        <h2 className="text-4xl">Evidence tiers</h2>
        <p className="mt-2 max-w-2xl text-muted">Every coaching answer carries one of these badges so you know where it comes from.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {TIERS.map((t) => (
            <div key={t.t} className="panel p-6">
              <span className={`border px-2 py-0.5 font-cond text-sm font-bold uppercase tracking-widest ${t.c}`}>{t.t}</span>
              <p className="mt-3 text-bone/90">{t.d}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section className="mt-20">
        <div className="panel panel-concrete p-8 md:p-12">
          <h2 className="text-4xl">What this is, and isn&apos;t</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div><p className="font-display text-2xl text-ember">It is</p><p className="mt-2 text-muted">A coaching and analytics tool that studies recorded matches after they are played, to help you prepare.</p></div>
            <div><p className="font-display text-2xl text-crimson-hi">It isn&apos;t</p><p className="mt-2 text-muted">A game, a store, or live in-match assistance. It does not read or change the game while you play.</p></div>
          </div>
          <Link href="/signup" className="btn btn-primary mt-8">Try the tools</Link>
        </div>
      </Section>
    </>
  );
}
