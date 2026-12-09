"use client";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { DemoBadge } from "@/components/ui";

const tip = { contentStyle: { background: "#141212", border: "1px solid rgba(235,228,216,.2)", color: "#ebe4d8" }, labelStyle: { color: "#f07a2a" } };

export default function DetailCharts({ freq, tx, accent }: { freq: { category: string; uses: number }[]; tx: { from: string; to: string; count: number }[]; accent: string }) {
  const max = Math.max(...tx.map((t) => t.count));
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <figure className="panel p-6">
        <div className="flex items-center justify-between"><figcaption className="font-display text-3xl">Move category frequency</figcaption><DemoBadge /></div>
        <div className="mt-4 h-72" role="img" aria-label={`Bar chart of move categories: ${freq.map((f) => `${f.category} ${f.uses}`).join(", ")}`}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={freq} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid stroke="rgba(235,228,216,.07)" vertical={false} />
              <XAxis dataKey="category" tick={{ fill: "#a59d93", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#a59d93", fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip {...tip} cursor={{ fill: "rgba(179,18,46,.12)" }} />
              <Bar dataKey="uses" radius={[2, 2, 0, 0]}>
                {freq.map((_, i) => <Cell key={i} fill={i % 2 ? "#b3122e" : accent} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </figure>
      <figure className="panel p-6">
        <div className="flex items-center justify-between"><figcaption className="font-display text-3xl">Top transitions</figcaption><DemoBadge /></div>
        <ul className="mt-5 space-y-4">
          {tx.map((t, i) => (
            <li key={i}>
              <div className="flex flex-wrap items-center gap-2 font-cond text-sm font-semibold uppercase tracking-wide">
                <span>{t.from}</span><span className="text-crimson-hi" aria-label="then">→</span><span>{t.to}</span>
                <span className="ml-auto text-ember">{t.count}×</span>
              </div>
              <div className="hbar mt-1"><span style={{ width: `${(t.count / max) * 100}%` }} /></div>
            </li>
          ))}
        </ul>
      </figure>
    </div>
  );
}
