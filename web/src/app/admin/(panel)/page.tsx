"use client";
import Link from "next/link";
import { AdminTitle, StatusPill } from "@/components/admin";
import { characters } from "@/data/characters";

const STAGES = [
  { n: "Ingest", s: "ok" as const, v: "128 videos" },
  { n: "Clip & label", s: "running" as const, v: "62% of batch 14" },
  { n: "Move detection", s: "ok" as const, v: "model v0.3 active" },
  { n: "Pattern mining", s: "queued" as const, v: "next run 02:00" },
  { n: "Coach index", s: "idle" as const, v: "waiting for backend" },
];
const FAILED = [
  { id: "job-4821", stage: "Ingest", item: "match_2611_r3.mp4", err: "Source link expired", at: "02:14" },
  { id: "job-4807", stage: "Clip & label", item: "law-showcase-07", err: "Clip shorter than 0.5s", at: "01:52" },
  { id: "job-4790", stage: "Move detection", item: "king-b007-031", err: "Low confidence (<0.40)", at: "00:37" },
];

export default function AdminDashboard() {
  const covered = characters.filter((c) => c.hasRealMoves);
  return (
    <>
      <AdminTitle title="Pipeline dashboard" sub="Status of every pipeline stage, data coverage per character and jobs that need attention." />
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {STAGES.map((s, i) => (
          <li key={s.n} className="panel p-4">
            <p className="font-cond text-xs font-bold uppercase tracking-widest text-muted">Stage {i + 1}</p>
            <p className="font-display text-2xl">{s.n}</p>
            <div className="mt-2"><StatusPill s={s.s} /></div>
            <p className="mt-2 text-sm text-muted">{s.v}</p>
          </li>
        ))}
      </ul>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <section className="panel p-6" aria-labelledby="cov">
          <h2 id="cov" className="text-3xl">Data coverage</h2>
          <p className="mt-1 text-sm text-muted">Labelled moves per character (dataset exports). Others are not labelled yet.</p>
          <ul className="mt-4 space-y-3">
            {characters.map((c) => {
              const moves = c.hasRealMoves ? c.moves.length : 0;
              const pct = Math.round((moves / 30) * 100);
              return (
                <li key={c.id} className="grid grid-cols-[140px_1fr_60px] items-center gap-3 font-cond text-sm">
                  <span className="truncate font-semibold">{c.name}</span>
                  <div className="hbar"><span style={{ width: `${pct}%` }} /></div>
                  <span className={moves ? "text-ember" : "text-muted"}>{moves ? `${moves} mv` : "none"}</span>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 font-cond text-sm uppercase tracking-widest text-steel">{covered.length} / {characters.length} characters labelled</p>
        </section>
        <section className="panel p-6" aria-labelledby="fj">
          <div className="flex items-center justify-between"><h2 id="fj" className="text-3xl">Failed jobs</h2><StatusPill s="failed" /></div>
          <div className="mt-4 overflow-x-auto">
            <table className="score-table min-w-[420px]">
              <thead><tr><th>Job</th><th>Stage</th><th>Error</th><th>At</th></tr></thead>
              <tbody>
                {FAILED.map((f) => (
                  <tr key={f.id}><td className="font-semibold">{f.id}<br /><span className="text-xs text-muted">{f.item}</span></td><td>{f.stage}</td><td className="text-[#ff9aa5]">{f.err}</td><td className="text-muted">{f.at}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/under-development" className="btn btn-primary !py-2">Retry failed</Link>
            <Link href="/admin/matches" className="btn btn-ghost !py-2">Open match data</Link>
          </div>
        </section>
      </div>
    </>
  );
}
