"use client";
import { useState } from "react";
import { AdminTitle } from "@/components/admin";
import FeatureStatus from "@/components/FeatureStatus";
import { CharacterSelect, FieldSelect, focusFirstError } from "@/components/forms";

const KINDS = ["Move transitions", "Punish habits", "Wake-up options", "Wall behaviour", "Round-start openers"];

export default function MinePatterns() {
  const [f, setF] = useState({ character: "", scope: "", min: 5, kinds: [] as string[] });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [open, setOpen] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!f.character) er.character = "Choose a character.";
    if (!f.scope) er.scope = "Choose the data scope.";
    if (!f.kinds.length) er.kinds = "Pick at least one pattern type.";
    setErrs(er);
    if (focusFirstError(er)) return;
    setOpen(true);
  };
  return (
    <>
      <AdminTitle title="Mine patterns" sub="Extract transitions and habits from analysed matches for one character." />
      <form noValidate onSubmit={submit} className="panel grid max-w-3xl gap-5 p-6 md:grid-cols-2">
        <CharacterSelect id="character" label="Character" value={f.character} onChange={(v) => setF({ ...f, character: v })} error={errs.character} />
        <FieldSelect id="scope" label="Data scope" value={f.scope} onChange={(v) => setF({ ...f, scope: v })} options={["All analysed matches", "Last 30 days", "Pro (tier A) only"]} error={errs.scope} />
        <div>
          <label htmlFor="min" className="lbl">Min occurrences: <span className="text-ember">{f.min}</span></label>
          <input id="min" type="range" min={2} max={20} value={f.min} onChange={(e) => setF({ ...f, min: Number(e.target.value) })} className="w-full accent-[#b3122e]" />
        </div>
        <fieldset className="md:col-span-2" aria-describedby={errs.kinds ? "kinds-err" : undefined}>
          <legend className="lbl">Pattern types</legend>
          <div id="kinds" tabIndex={-1} className="flex flex-wrap gap-2">
            {KINDS.map((k) => {
              const on = f.kinds.includes(k);
              return (
                <label key={k} className={`cursor-pointer border px-3 py-2 font-cond text-sm font-bold uppercase tracking-wider ${on ? "border-ember bg-ember/15 text-ember" : "border-white/15"}`}>
                  <input type="checkbox" className="sr-only" checked={on} onChange={() => setF({ ...f, kinds: on ? f.kinds.filter((x) => x !== k) : [...f.kinds, k] })} />{k}
                </label>
              );
            })}
          </div>
          {errs.kinds && <p id="kinds-err" className="err">{errs.kinds}</p>}
        </fieldset>
        <div className="md:col-span-2"><button className="btn btn-primary" type="submit">Run mining job</button></div>
      </form>
      <FeatureStatus open={open} onClose={() => setOpen(false)} title="Pattern mining" />
    </>
  );
}
