"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { archetypes, characters, difficulties, type Character } from "@/data/characters";
import CharacterArt from "@/components/CharacterArt";
import { DemoBadge, Section } from "@/components/ui";

function useCols() {
  const [cols, setCols] = useState(5);
  useEffect(() => {
    const f = () => setCols(window.innerWidth >= 1024 ? 5 : window.innerWidth >= 640 ? 3 : 2);
    f(); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f);
  }, []);
  return cols;
}

function Card({ c, selected, onSelect, onOpen, idx }: { c: Character; selected: boolean; onSelect: () => void; onOpen: () => void; idx: number }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = ref.current!.getBoundingClientRect();
    setTilt({ x: ((e.clientY - r.top) / r.height - 0.5) * -10, y: ((e.clientX - r.left) / r.width - 0.5) * 12 });
  };
  return (
    <motion.li initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.035, duration: 0.4 }} style={{ perspective: 900 }}>
      <button
        ref={ref} type="button" data-card={c.id} data-index={idx}
        aria-pressed={selected}
        onFocus={onSelect} onMouseEnter={onSelect} onClick={onOpen}
        onPointerMove={onMove} onPointerLeave={() => setTilt({ x: 0, y: 0 })}
        className={`group relative block aspect-[3/4] w-full overflow-hidden bg-char text-left outline-none transition-[box-shadow,transform] duration-200 ${selected ? "ring-2 ring-ember shadow-[0_0_0_4px_rgba(179,18,46,.35),0_20px_50px_rgba(0,0,0,.6)]" : "ring-1 ring-white/10"}`}
        style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`, transformStyle: "preserve-3d" }}
      >
        <div className="absolute inset-0" aria-hidden="true" style={{ background: `radial-gradient(circle at 50% 35%, ${c.accent}40, transparent 62%), linear-gradient(180deg,#1b1716,#0d0b0b)` }} />
        <div className="absolute inset-0 opacity-40" aria-hidden="true" style={{ backgroundImage: "repeating-linear-gradient(115deg, rgba(255,255,255,.03) 0 2px, transparent 2px 14px)" }} />
        <div className={`absolute inset-0 transition-transform duration-500 ${selected ? "scale-[1.07]" : "group-hover:scale-105"}`}>
          <CharacterArt c={c} priority={idx < 5} />
        </div>
        {/* slash highlight */}
        <span aria-hidden="true" className={`absolute -inset-y-4 -left-1/2 w-1/3 rotate-[20deg] bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-500 ${selected ? "translate-x-[420%]" : "-translate-x-full"}`} />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/85 to-transparent px-3 pb-3 pt-12">
          <p className="font-display text-xl leading-none md:text-2xl">{c.name}</p>
          <p className="mt-1 font-cond text-xs font-bold uppercase tracking-widest text-ember md:text-sm">{c.archetype}<span className="sr-only">, {c.difficulty}</span></p>
        </div>
        <DemoBadge label="Demo stats" className="absolute right-2 top-2 !text-[10px]" />
        {selected && (
          <>
            <span aria-hidden="true" className="absolute left-0 top-0 h-6 w-6 border-l-4 border-t-4 border-ember" />
            <span aria-hidden="true" className="absolute bottom-0 right-0 h-6 w-6 border-b-4 border-r-4 border-ember" />
            <span aria-hidden="true" className="spark-burst absolute inset-0" />
          </>
        )}
      </button>
    </motion.li>
  );
}

export default function SelectScreen() {
  const router = useRouter();
  const cols = useCols();
  const [q, setQ] = useState("");
  const [arch, setArch] = useState("all");
  const [diff, setDiff] = useState("all");
  const [sel, setSel] = useState(0);
  const [leaving, setLeaving] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const list = useMemo(() => characters.filter((c) =>
    (arch === "all" || c.archetype === arch) && (diff === "all" || c.difficulty === diff) &&
    (!q.trim() || c.name.toLowerCase().includes(q.trim().toLowerCase()) || c.archetype.toLowerCase().includes(q.trim().toLowerCase()))
  ), [q, arch, diff]);
  useEffect(() => { setSel((s) => Math.min(s, Math.max(0, list.length - 1))); }, [list.length]);

  const open = useCallback((c: Character) => {
    setLeaving(c.id);
    setTimeout(() => router.push(`/characters/${c.id}`), 280);
  }, [router]);

  const onKey = (e: React.KeyboardEvent) => {
    if (!list.length) return;
    let n = sel;
    if (e.key === "ArrowRight") n = Math.min(list.length - 1, sel + 1);
    else if (e.key === "ArrowLeft") n = Math.max(0, sel - 1);
    else if (e.key === "ArrowDown") n = Math.min(list.length - 1, sel + cols);
    else if (e.key === "ArrowUp") n = Math.max(0, sel - cols);
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(list[sel]); return; }
    else return;
    e.preventDefault(); setSel(n);
    (listRef.current?.querySelector(`[data-index="${n}"]`) as HTMLElement | null)?.focus();
  };

  const current = list[sel];
  return (
    <Section>
      <style>{`
        .spark-burst{background:
          radial-gradient(2px 2px at 12% 88%, #ffb35c, transparent), radial-gradient(2px 2px at 30% 78%, #f07a2a, transparent),
          radial-gradient(2px 2px at 70% 84%, #ffb35c, transparent), radial-gradient(2px 2px at 88% 76%, #e23a52, transparent),
          radial-gradient(1.5px 1.5px at 50% 92%, #fff0d6, transparent);
          animation: spark-up 1.4s ease-out infinite; mix-blend-mode: screen}
        @keyframes spark-up{0%{transform:translateY(0);opacity:1}100%{transform:translateY(-40%);opacity:0}}
      `}</style>
      <div className="panel mb-6 grid gap-4 p-4 md:grid-cols-[1.4fr_1fr_1fr]" role="search">
        <div>
          <label htmlFor="q" className="lbl">Search</label>
          <input id="q" className="field" placeholder="Name or archetype" value={q} maxLength={40} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div>
          <label htmlFor="arch" className="lbl">Archetype</label>
          <select id="arch" className="field" value={arch} onChange={(e) => setArch(e.target.value)}>
            <option value="all">All archetypes</option>
            {archetypes.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="diff" className="lbl">Difficulty</label>
          <select id="diff" className="field" value={diff} onChange={(e) => setDiff(e.target.value)}>
            <option value="all">All difficulties</option>
            {difficulties.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 font-cond uppercase tracking-widest text-muted" aria-live="polite">
        <span>{list.length} fighter{list.length === 1 ? "" : "s"}</span>
        {current && <span className="text-bone">Selected: <span className="text-ember">{current.name}</span> · {current.difficulty}</span>}
      </div>

      {list.length === 0 ? (
        <div className="panel p-10 text-center">
          <p className="font-display text-3xl">No fighters match</p>
          <button className="btn btn-ghost mt-4" onClick={() => { setQ(""); setArch("all"); setDiff("all"); }}>Clear filters</button>
        </div>
      ) : (
        <ul ref={listRef} onKeyDown={onKey} className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-5" aria-label="Character select grid">
          {list.map((c, i) => (
            <Card key={c.id} c={c} idx={i} selected={i === sel} onSelect={() => setSel(i)} onOpen={() => open(c)} />
          ))}
        </ul>
      )}
      {leaving && (
        <motion.div aria-hidden="true" className="fixed inset-0 z-[95] bg-crimson"
          initial={{ clipPath: "polygon(0 0, 0 0, -30% 100%, -30% 100%)" }}
          animate={{ clipPath: "polygon(0 0, 130% 0, 100% 100%, -30% 100%)" }} transition={{ duration: 0.3, ease: [0.7, 0, 0.3, 1] }} />
      )}
    </Section>
  );
}
