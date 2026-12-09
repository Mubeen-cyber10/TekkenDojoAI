import Link from "next/link";
import HomeHero from "./_home/HomeHero";
import FeaturedCarousel from "./_home/FeaturedCarousel";
import { DemoBadge, Section } from "@/components/ui";

const FEATURES = [
  { t: "Coaching Chat", d: "Ask about any matchup. Every answer shows where its evidence comes from, by voice or by text.", href: "/chat", n: "01" },
  { t: "Counter-Strategy", d: "Pick your character and the opponent. Get the punishes, the habits to exploit and what to avoid.", href: "/counter-strategy", n: "02" },
  { t: "Multi-Round Game Plan", d: "A round-by-round plan that adapts as the opponent shows their patterns.", href: "/game-plan", n: "03" },
  { t: "Character Recommendation", d: "Tell us how you like to play. We match you with fighters that suit your style.", href: "/recommend", n: "04" },
  { t: "Insights Dashboard", d: "Move frequency, transition graphs and win patterns mined from pro footage.", href: "/insights", n: "05" },
  { t: "Video Analysis", d: "Upload a short clip (up to 2 minutes) and get a move timeline of the exchange.", href: "/video-analysis", n: "06" },
];
const STEPS = [
  { t: "Collect", d: "Professional match footage and showcase videos." },
  { t: "Detect", d: "Moves are recognised and labelled clip by clip." },
  { t: "Mine", d: "Patterns, transitions and win conditions are extracted." },
  { t: "Coach", d: "Evidence-backed advice, plans and counters." },
];

export default function Home() {
  return (
    <>
      <HomeHero />

      <Section className="mt-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="slash-tag"><span>Roster</span></span>
            <h2 className="mt-3 text-4xl md:text-6xl">Featured fighters</h2>
          </div>
          <Link href="/characters" className="btn btn-ghost">View all 15</Link>
        </div>
        <FeaturedCarousel />
      </Section>

      <Section className="mt-24">
        <span className="slash-tag"><span>Coach tools</span></span>
        <h2 className="mt-3 text-4xl md:text-6xl">Your corner team</h2>
        <p className="mt-3 max-w-2xl text-muted">Six tools built on pattern data from professional matches. Free to browse. Sign in to use them.</p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <Link key={f.href} href={f.href} className="panel panel-edge group block p-6 transition-transform hover:-translate-y-1">
              <span className="font-display text-5xl text-ash-2 transition-colors group-hover:text-crimson">{f.n}</span>
              <h3 className="mt-2 text-2xl">{f.t}</h3>
              <p className="mt-2 text-muted">{f.d}</p>
              <span className="mt-4 inline-block font-cond text-sm font-bold uppercase tracking-widest text-ember">Open tool →</span>
            </Link>
          ))}
        </div>
      </Section>

      <Section className="mt-24">
        <div className="panel panel-concrete p-8 md:p-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-4xl md:text-5xl">How it works</h2>
            <Link href="/how-it-works" className="btn btn-ghost">Full pipeline</Link>
          </div>
          <ol className="mt-8 grid gap-6 md:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.t} className="relative">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 -skew-x-12 items-center justify-center bg-crimson font-display text-xl text-white"><span className="skew-x-12">{i + 1}</span></span>
                  <span className="font-display text-2xl">{s.t}</span>
                </div>
                <p className="mt-2 text-muted">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section className="mt-24">
        <div className="relative overflow-hidden border border-crimson/40 bg-gradient-to-r from-blood/60 via-char to-char p-10 text-center md:p-16">
          <h2 className="text-4xl md:text-6xl">Step into the dojo</h2>
          <p className="mx-auto mt-3 max-w-xl text-bone/85">Create a free demo account and try every coaching tool.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/signup" className="btn btn-primary">Create account</Link>
            <Link href="/characters" className="btn btn-ghost">Browse characters</Link>
          </div>
          <DemoBadge className="mt-6" label="Demo build: data is placeholder" />
        </div>
      </Section>
    </>
  );
}
