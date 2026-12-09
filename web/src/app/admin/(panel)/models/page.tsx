"use client";
import { useState } from "react";
import { AdminTitle, StatusPill } from "@/components/admin";
import FeatureStatus from "@/components/FeatureStatus";

const MODELS = [
  { v: "v0.3", date: "2026-12-04", data: "four-chars-v3", acc: 71, top3: 88, status: "ok" as const },
  { v: "v0.2", date: "2026-11-20", data: "four-chars-v2", acc: 63, top3: 82, status: "idle" as const },
  { v: "v0.1", date: "2026-11-02", data: "king-law-v1", acc: 54, top3: 74, status: "idle" as const },
];

export default function Models() {
  const [active, setActive] = useState("v0.3");
  const [confirm, setConfirm] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <AdminTitle title="Model management" sub="Versions of the move-recognition model. Accuracy values are demo numbers." />
      <div className="panel overflow-x-auto p-6">
        <table className="score-table min-w-[640px]">
          <thead><tr><th>Version</th><th>Trained</th><th>Dataset</th><th>Top-1</th><th>Top-3</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>
            {MODELS.map((m) => (
              <tr key={m.v}>
                <td className="font-display text-xl">{m.v}{active === m.v && <span className="ml-2 align-middle font-cond text-xs font-bold uppercase tracking-widest text-ember">Active</span>}</td>
                <td className="text-muted">{m.date}</td><td>{m.data}</td>
                <td><div className="flex items-center gap-2"><div className="hbar w-20"><span style={{ width: `${m.acc}%` }} /></div>{m.acc}%</div></td>
                <td>{m.top3}%</td>
                <td><StatusPill s={active === m.v ? "ok" : "idle"} /></td>
                <td>{active !== m.v && <button className="btn btn-ghost !min-h-0 !px-3 !py-1.5 !text-xs" onClick={() => setConfirm(m.v)}>Set active</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-6 flex gap-3">
        <button className="btn btn-primary" onClick={() => setOpen(true)}>Train new version</button>
      </div>
      {confirm && (
        <div role="alertdialog" aria-modal="true" aria-labelledby="cm-title" className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4">
          <div className="panel panel-edge max-w-md p-6">
            <p id="cm-title" className="font-display text-3xl">Switch active model?</p>
            <p className="mt-2 text-muted">Make <b>{confirm}</b> the active model. New analyses will use it. (Demo: nothing is deployed.)</p>
            <div className="mt-6 flex gap-3">
              <button className="btn btn-primary" autoFocus onClick={() => { setActive(confirm); setConfirm(null); }}>Yes, switch</button>
              <button className="btn btn-ghost" onClick={() => setConfirm(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
      <FeatureStatus open={open} onClose={() => setOpen(false)} title="Model training" />
    </>
  );
}
