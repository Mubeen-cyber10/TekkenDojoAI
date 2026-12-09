import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categoryFrequency, characters, getCharacter, topTransitions } from "@/data/characters";
import { DemoBadge, Section, StatBar } from "@/components/ui";
import DetailHero from "./DetailHero";
import DetailCharts from "./DetailCharts";

export function generateStaticParams() {
  return characters.map((c) => ({ id: c.id }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const c = getCharacter(id);
  return { title: c ? c.name : "Character", description: c?.playStyle };
}

export default async function CharacterDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = getCharacter(id);
  if (!c) notFound();
  const idx = characters.findIndex((x) => x.id === c.id);
  const prev = characters[(idx - 1 + characters.length) % characters.length];
  const next = characters[(idx + 1) % characters.length];
  const freq = categoryFrequency(c);
  const tx = topTransitions(c);

  return (
    <>
      <DetailHero c={c} />

      <Section className="relative mt-10">
        <p className="mb-6 border-l-2 border-gold/60 bg-gold/5 px-4 py-2 text-sm text-gold">
          Stats here are demo values. Real statistics appear when the backend is connected.
        </p>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="panel p-6">
            <div className="flex items-center justify-between"><h2 className="text-3xl">Characteristics</h2><DemoBadge /></div>
            <dl className="mt-4 grid grid-cols-2 gap-3 font-cond">
              <div><dt className="text-xs uppercase tracking-widest text-muted">Archetype</dt><dd className="text-lg font-bold">{c.archetype}</dd></div>
              <div><dt className="text-xs uppercase tracking-widest text-muted">Difficulty</dt><dd className="text-lg font-bold">{c.difficulty}</dd></div>
            </dl>
            <p className="mt-3 text-muted">{c.playStyle}</p>
            <div className="mt-5 space-y-3">
              <StatBar label="Range" value={c.stats.range} />
              <StatBar label="Speed" value={c.stats.speed} />
              <StatBar label="Power" value={c.stats.power} />
              <StatBar label="Defense" value={c.stats.defense} />
            </div>
          </div>
          <div className="panel p-6">
            <h2 className="text-3xl text-ember">Strengths</h2>
            <ul className="mt-3 space-y-2">
              {c.strengths.map((s) => <li key={s} className="flex gap-2"><span className="mt-2 h-2 w-2 shrink-0 rotate-45 bg-ember" aria-hidden="true" />{s}</li>)}
            </ul>
            <h2 className="mt-6 text-3xl text-crimson-hi">Weaknesses</h2>
            <ul className="mt-3 space-y-2">
              {c.weaknesses.map((s) => <li key={s} className="flex gap-2"><span className="mt-2 h-2 w-2 shrink-0 rotate-45 bg-crimson" aria-hidden="true" />{s}</li>)}
            </ul>
          </div>
          <div className="panel p-6">
            <h2 className="text-3xl">Recommended playstyle</h2>
            <p className="mt-3 text-bone/90">{c.recommendedPlaystyle}</p>
            <h2 className="mt-6 text-3xl">Counter tips</h2>
            <ol className="mt-3 space-y-2">
              {c.counterTips.map((s, i) => <li key={s} className="flex gap-3"><span className="font-display text-xl text-crimson-hi">{i + 1}</span>{s}</li>)}
            </ol>
          </div>
        </div>
      </Section>

      <Section className="mt-10">
        <div className="panel p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-3xl">Power moves</h2>
            <div className="flex gap-2">
              {c.hasRealMoves && <span className="border border-steel/40 px-2 py-0.5 font-cond text-[11px] font-bold uppercase tracking-[.16em] text-steel">Names from project dataset</span>}
              <DemoBadge />
            </div>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="score-table min-w-[480px]">
              <thead><tr><th>#</th><th>Move</th><th>Category</th>{c.hasRealMoves && <th>Labelled clips</th>}</tr></thead>
              <tbody>
                {c.moves.slice(0, c.hasRealMoves ? 12 : 8).map((mv, i) => (
                  <tr key={mv.name}><td className="w-10 text-muted">{String(i + 1).padStart(2, "0")}</td><td className="font-semibold">{mv.name}</td><td className="text-ember">{mv.category}</td>{c.hasRealMoves && <td>{mv.clips}</td>}</tr>
                ))}
              </tbody>
            </table>
          </div>
          {c.hasRealMoves && <p className="mt-3 text-sm text-muted">Showing 12 of {c.moves.length} labelled moves.</p>}
        </div>
      </Section>

      <Section className="mt-10">
        <DetailCharts freq={freq} tx={tx} accent={c.accent} />
      </Section>

      <Section className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-y border-white/10 py-6">
          <Link href={`/characters/${prev.id}`} className="btn btn-ghost">← {prev.name}</Link>
          <Link href="/characters" className="font-cond font-bold uppercase tracking-widest text-muted hover:text-ember">All characters</Link>
          <Link href={`/characters/${next.id}`} className="btn btn-ghost">{next.name} →</Link>
        </div>
      </Section>
    </>
  );
}
