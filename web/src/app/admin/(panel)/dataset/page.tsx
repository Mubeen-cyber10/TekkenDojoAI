"use client";
import { useState } from "react";
import { AdminTitle } from "@/components/admin";
import FeatureStatus from "@/components/FeatureStatus";
import { focusFirstError } from "@/components/forms";
import { characters } from "@/data/characters";

export default function DatasetBuilder() {
  const labelled = characters.filter((c) => c.hasRealMoves);
  const [sel, setSel] = useState<string[]>([]);
  const [split, setSplit] = useState({ train: 70, val: 15, test: 15 });
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [name, setName] = useState("");
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [open, setOpen] = useState(false);
  const total = split.train + split.val + split.test;
  const clips = labelled.filter((c) => sel.includes(c.id)).reduce((s, c) => s + c.moves.reduce((a, m) => a + (m.clips ?? 0), 0), 0);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!/^[a-z0-9][a-z0-9-]{2,39}$/.test(name)) er.dsname = "Name: 3–40 lowercase letters, numbers or dashes.";
    if (!sel.length) er.chars = "Select at least one character.";
    if (total !== 100) er.split = `Splits must add up to 100% (now ${total}%).`;
    setErrs(er);
    if (focusFirstError(er)) return;
    setOpen(true);
  };
  return (
    <>
      <AdminTitle title="Training dataset builder" sub="Pick labelled characters and splits to assemble a training dataset export." />
      <form noValidate onSubmit={submit} className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <div className="panel p-6">
          <fieldset aria-describedby={errs.chars ? "chars-err" : undefined}>
            <legend className="font-display text-2xl">Characters with labelled clips</legend>
            <ul id="chars" tabIndex={-1} className="mt-4 space-y-2">
              {labelled.map((c) => {
                const n = c.moves.reduce((a, m) => a + (m.clips ?? 0), 0);
                const on = sel.includes(c.id);
                return (
                  <li key={c.id}>
                    <label className={`flex cursor-pointer items-center justify-between border px-4 py-3 ${on ? "border-ember bg-ember/10" : "border-white/10"}`}>
                      <span className="flex items-center gap-3">
                        <input type="checkbox" checked={on} className="h-5 w-5 accent-[#b3122e]" onChange={() => setSel(on ? sel.filter((x) => x !== c.id) : [...sel, c.id])} />
                        <span className="font-display text-xl">{c.name}</span>
                      </span>
                      <span className="font-cond text-sm text-muted">{c.moves.length} moves · {n} clips</span>
                    </label>
                  </li>
                );
              })}
            </ul>
            {errs.chars && <p id="chars-err" className="err">{errs.chars}</p>}
            <p className="mt-3 text-sm text-muted">Other characters have no labelled clips yet.</p>
          </fieldset>
        </div>
        <div className="panel grid content-start gap-5 p-6">
          <div>
            <label htmlFor="dsname" className="lbl">Dataset name</label>
            <input id="dsname" className="field" placeholder="e.g. four-chars-v4" value={name} maxLength={40} aria-invalid={!!errs.dsname} aria-describedby={errs.dsname ? "dsname-err" : undefined} onChange={(e) => setName(e.target.value.toLowerCase())} />
            {errs.dsname && <p id="dsname-err" className="err">{errs.dsname}</p>}
          </div>
          {(["train", "val", "test"] as const).map((k) => (
            <div key={k}>
              <label htmlFor={`sp-${k}`} className="lbl">{k} split: <span className="text-ember">{split[k]}%</span></label>
              <input id={`sp-${k}`} type="range" min={0} max={100} step={5} value={split[k]} onChange={(e) => setSplit({ ...split, [k]: Number(e.target.value) })} className="w-full accent-[#b3122e]" />
            </div>
          ))}
          <p id="split" tabIndex={-1} className={`font-cond font-bold uppercase tracking-widest ${total === 100 ? "text-[#9fd49a]" : "text-[#ff9aa5]"}`}>Total {total}%</p>
          {errs.split && <p className="err">{errs.split}</p>}
          <label className="flex items-center gap-3"><input type="checkbox" className="h-5 w-5 accent-[#b3122e]" checked={verifiedOnly} onChange={(e) => setVerifiedOnly(e.target.checked)} />Human-verified clips only</label>
          <p className="font-cond uppercase tracking-widest text-steel">Selected clips: <span className="text-bone">{clips}</span></p>
          <button className="btn btn-primary" type="submit">Build dataset</button>
        </div>
      </form>
      <FeatureStatus open={open} onClose={() => setOpen(false)} title="Dataset build" />
    </>
  );
}
