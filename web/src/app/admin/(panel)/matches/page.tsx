"use client";
import { useMemo, useState } from "react";
import { AdminTitle } from "@/components/admin";
import { getCharacter } from "@/data/characters";
import { sanitize } from "@/lib/validate";

interface Row { id: string; p1: string; p2: string; winner: "P1" | "P2"; rounds: string; kind: "MATCH" | "SHOWCASE"; date: string }
const INITIAL: Row[] = [
  { id: "m-2611", p1: "king", p2: "law", winner: "P1", rounds: "3-2", kind: "MATCH", date: "2026-12-01" },
  { id: "m-2612", p1: "xiaoyu", p2: "claudio", winner: "P2", rounds: "1-3", kind: "MATCH", date: "2026-12-01" },
  { id: "m-2614", p1: "law", p2: "jin-kazama", winner: "P1", rounds: "3-0", kind: "MATCH", date: "2026-12-02" },
  { id: "m-2620", p1: "claudio", p2: "king", winner: "P1", rounds: "3-1", kind: "MATCH", date: "2026-12-03" },
  { id: "s-0107", p1: "king", p2: "-", winner: "P1", rounds: "-", kind: "SHOWCASE", date: "2026-12-04" },
  { id: "m-2633", p1: "nina-williams", p2: "xiaoyu", winner: "P2", rounds: "2-3", kind: "MATCH", date: "2026-12-05" },
];
const name = (id: string) => getCharacter(id)?.name ?? id;

export default function ManageMatches() {
  const [rows, setRows] = useState(INITIAL);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Row | null>(null);
  const [del, setDel] = useState<Row | null>(null);
  const [err, setErr] = useState("");
  const [toast, setToast] = useState("");
  const list = useMemo(() => rows.filter((r) => !q || [r.id, name(r.p1), name(r.p2)].some((s) => s.toLowerCase().includes(q.toLowerCase()))), [rows, q]);
  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(""), 2500); };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (editing.kind === "MATCH" && !/^[0-3]-[0-3]$/.test(editing.rounds)) { setErr("Rounds must look like 3-2."); return; }
    setRows(rows.map((r) => (r.id === editing.id ? { ...editing, rounds: sanitize(editing.rounds, 5) } : r)));
    setEditing(null); setErr(""); flash("Row updated (demo only).");
  };

  return (
    <>
      <AdminTitle title="Manage match data" sub="Review, edit or remove analysed matches. Changes here are local to this demo." />
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div className="w-72"><label htmlFor="q" className="lbl">Search</label><input id="q" className="field" placeholder="Match id or character" value={q} maxLength={40} onChange={(e) => setQ(e.target.value)} /></div>
        <p className="font-cond uppercase tracking-widest text-muted">{list.length} rows</p>
      </div>
      <div className="panel overflow-x-auto p-4">
        {list.length === 0 ? <p className="p-6 text-center text-muted">No matches found.</p> : (
          <table className="score-table min-w-[720px]">
            <thead><tr><th>ID</th><th>Type</th><th>Player 1</th><th>Player 2</th><th>Rounds</th><th>Winner</th><th>Date</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.id}>
                  <td className="font-semibold">{r.id}</td><td className="text-steel">{r.kind}</td>
                  <td>{name(r.p1)}</td><td>{r.p2 === "-" ? "-" : name(r.p2)}</td>
                  <td>{r.rounds}</td><td className="text-ember">{r.winner}</td><td className="text-muted">{r.date}</td>
                  <td className="whitespace-nowrap">
                    <button className="mr-2 font-cond text-sm font-bold uppercase tracking-wider text-steel hover:text-ember" onClick={() => { setEditing(r); setErr(""); }} aria-label={`Edit ${r.id}`}>Edit</button>
                    <button className="font-cond text-sm font-bold uppercase tracking-wider text-[#ff9aa5] hover:text-crimson-hi" onClick={() => setDel(r)} aria-label={`Delete ${r.id}`}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {toast && <p role="status" className="fixed bottom-6 right-6 z-[130] border-l-4 border-ember bg-char px-4 py-3 font-cond font-bold uppercase tracking-wider shadow-2xl">{toast}</p>}

      {editing && (
        <div role="dialog" aria-modal="true" aria-labelledby="ed-title" className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4">
          <form onSubmit={save} className="panel panel-edge grid w-full max-w-md gap-4 p-6" noValidate>
            <p id="ed-title" className="font-display text-3xl">Edit {editing.id}</p>
            <div>
              <label htmlFor="rounds" className="lbl">Rounds (P1-P2)</label>
              <input id="rounds" className="field" autoFocus value={editing.rounds} maxLength={5} aria-invalid={!!err} aria-describedby={err ? "rounds-err" : undefined} onChange={(e) => setEditing({ ...editing, rounds: e.target.value })} />
              {err && <p id="rounds-err" className="err">{err}</p>}
            </div>
            <div>
              <label htmlFor="winner" className="lbl">Winner</label>
              <select id="winner" className="field" value={editing.winner} onChange={(e) => setEditing({ ...editing, winner: e.target.value as Row["winner"] })}><option>P1</option><option>P2</option></select>
            </div>
            <div className="flex gap-3"><button className="btn btn-primary" type="submit">Save</button><button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button></div>
          </form>
        </div>
      )}
      {del && (
        <div role="alertdialog" aria-modal="true" aria-labelledby="del-title" className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4">
          <div className="panel panel-edge max-w-md p-6">
            <p id="del-title" className="font-display text-3xl">Delete {del.id}?</p>
            <p className="mt-2 text-muted">This removes the match and its move timeline from the dataset. This cannot be undone.</p>
            <div className="mt-6 flex gap-3">
              <button className="btn btn-primary" autoFocus onClick={() => { setRows(rows.filter((r) => r.id !== del.id)); setDel(null); flash("Row deleted (demo only)."); }}>Delete</button>
              <button className="btn btn-ghost" onClick={() => setDel(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
