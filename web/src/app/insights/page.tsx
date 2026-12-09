"use client";
import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts";
import { CharacterSelect } from "@/components/forms";
import { DemoBadge, PageHeader, RequireAuth, Section } from "@/components/ui";
import { categoryFrequency, getCharacter, topTransitions } from "@/data/characters";
import Link from "next/link";

const tip = { contentStyle: { background: "#141212", border: "1px solid rgba(235,228,216,.2)", color: "#ebe4d8" }, labelStyle: { color: "#f07a2a" } };

function TransitionGraph({ edges }: { edges: { from: string; to: string; count: number }[] }) {
  const nodes = Array.from(new Set(edges.flatMap((e) => [e.from, e.to])));
  const W = 560, H = 340, cx = W / 2, cy = H / 2, R = 125;
  const pos = Object.fromEntries(nodes.map((n, i) => {
    const a = (i / nodes.length) * Math.PI * 2 - Math.PI / 2;
    return [n, { x: cx + Math.cos(a) * R * 1.55, y: cy + Math.sin(a) * R }];
  }));
  const max = Math.max(...edges.map((e) => e.count));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Transition graph: ${edges.map((e) => `${e.from} to ${e.to}, ${e.count} times`).join("; ")}`}>
      <defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 10 5 0 10z" fill="#f07a2a" /></marker></defs>
      {edges.map((e, i) => {
        const a = pos[e.from], b = pos[e.to];
        if (e.from === e.to) return <circle key={i} cx={a.x} cy={a.y - 24} r={14} fill="none" stroke="#f07a2a" strokeOpacity={0.4 + (e.count / max) * 0.6} strokeWidth={1 + (e.count / max) * 3} />;
        const mx = (a.x + b.x) / 2 + (b.y - a.y) * 0.15, my = (a.y + b.y) / 2 - (b.x - a.x) * 0.15;
        return <path key={i} d={`M${a.x} ${a.y} Q${mx} ${my} ${b.x} ${b.y}`} fill="none" stroke="#f07a2a" strokeOpacity={0.35 + (e.count / max) * 0.65} strokeWidth={1 + (e.count / max) * 4} markerEnd="url(#arr)" />;
      })}
      {nodes.map((n) => (
        <g key={n} transform={`translate(${pos[n].x},${pos[n].y})`}>
          <rect x={-64} y={-14} width={128} height={28} fill="#1b1716" stroke="#b3122e" />
          <text textAnchor="middle" dy="5" fill="#ebe4d8" fontSize="11" fontFamily="var(--font-barlow-cond)" fontWeight="700">{n.length > 20 ? n.slice(0, 19) + "…" : n}</text>
        </g>
      ))}
    </svg>
  );
}

function Dashboard() {
  const [id, setId] = useState("king");
  const c = getCharacter(id) ?? getCharacter("king")!;
  const freq = useMemo(() => categoryFrequency(c), [c]);
  const tx = useMemo(() => topTransitions(c), [c]);
  const win = useMemo(() => Array.from({ length: 8 }, (_, i) => {
    const s = (c.stats.power + c.stats.speed + i * 7) % 30;
    return { match: `M${i + 1}`, "Round wins": 40 + s, "Punish success": 35 + ((s * 3) % 40), "Wall conversions": 20 + ((s * 5) % 45) };
  }), [c]);
  const kpis = [
    { k: "Matches analysed", v: 24 + (c.stats.power % 9) },
    { k: "Moves labelled", v: c.moves.reduce((s, m) => s + (m.clips ?? 5), 0) },
    { k: "Avg punish rate", v: `${50 + (c.stats.speed % 30)}%` },
    { k: "Most used", v: c.moves[0].name },
  ];
  return (
    <>
      <PageHeader kicker="Insights" title="Insights dashboard" sub="Move frequency, transitions and win patterns mined from match footage.">
        <div className="mt-6 flex flex-wrap items-end gap-4">
          <div className="w-72"><CharacterSelect id="ch" label="Character" value={id} onChange={(v) => v && setId(v)} /></div>
          <DemoBadge label="Demo data: charts are placeholder values" />
        </div>
      </PageHeader>
      <Section>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((k) => (
            <li key={k.k} className="panel panel-edge p-5">
              <p className="font-cond text-xs font-bold uppercase tracking-widest text-muted">{k.k}</p>
              <p className="mt-1 truncate font-display text-3xl text-bone" title={String(k.v)}>{k.v}</p>
            </li>
          ))}
        </ul>
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <figure className="panel p-6">
            <figcaption className="flex items-center justify-between font-display text-2xl">Move frequency <DemoBadge /></figcaption>
            <div className="mt-4 h-72" role="img" aria-label={`Move frequency: ${freq.map((f) => `${f.category} ${f.uses}`).join(", ")}`}>
              <ResponsiveContainer>
                <BarChart data={freq} margin={{ left: -16, right: 8 }}>
                  <CartesianGrid stroke="rgba(235,228,216,.07)" vertical={false} />
                  <XAxis dataKey="category" tick={{ fill: "#a59d93", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#a59d93", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip {...tip} cursor={{ fill: "rgba(179,18,46,.12)" }} />
                  <Bar dataKey="uses" fill="#b3122e" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </figure>
          <figure className="panel p-6">
            <figcaption className="flex items-center justify-between font-display text-2xl">Transition graph <DemoBadge /></figcaption>
            <div className="mt-4"><TransitionGraph edges={tx} /></div>
          </figure>
          <figure className="panel p-6 lg:col-span-2">
            <figcaption className="flex items-center justify-between font-display text-2xl">Win patterns <DemoBadge /></figcaption>
            <div className="mt-4 h-80" role="img" aria-label="Line chart of round wins, punish success and wall conversions across 8 demo matches">
              <ResponsiveContainer>
                <LineChart data={win} margin={{ left: -16, right: 8 }}>
                  <CartesianGrid stroke="rgba(235,228,216,.07)" />
                  <XAxis dataKey="match" tick={{ fill: "#a59d93", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis unit="%" tick={{ fill: "#a59d93", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip {...tip} />
                  <Legend wrapperStyle={{ color: "#ebe4d8" }} />
                  <Line type="monotone" dataKey="Round wins" stroke="#f07a2a" strokeWidth={2.5} dot={false} />
                  <Line type="monotone" dataKey="Punish success" stroke="#e23a52" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="Wall conversions" stroke="#c9a24a" strokeWidth={2} strokeDasharray="5 4" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </figure>
        </div>
        <div className="mt-6 flex justify-end"><Link href="/coming-soon" className="btn btn-ghost">Export report (PDF)</Link></div>
      </Section>
    </>
  );
}
export default function InsightsPage() { return <RequireAuth><Dashboard /></RequireAuth>; }
