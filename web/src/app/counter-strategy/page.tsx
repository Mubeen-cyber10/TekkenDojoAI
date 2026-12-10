"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import FeatureStatus from "@/components/FeatureStatus";
import { CharacterSelect, FieldSelect, focusFirstError, TextArea } from "@/components/forms";
import { PageHeader, RequireAuth, Section } from "@/components/ui";
import { getCharacter } from "@/data/characters";
import { sanitize } from "@/lib/validate";

const FOCUS = ["Punishes", "Throw breaks", "Sidestep direction", "Wall pressure", "Low defence", "Okizeme"];

function Form() {
  const sp = useSearchParams();
  const pre = getCharacter(sp.get("opponent") || "")?.id ?? "";
  const [f, setF] = useState({ me: "", opp: pre, level: "", focus: [] as string[], notes: "" });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [open, setOpen] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!f.me) er.me = "Choose your character.";
    if (!f.opp) er.opp = "Choose the opponent.";
    if (f.me && f.me === f.opp) er.opp = "Pick a different opponent for a counter-strategy.";
    if (!f.level) er.level = "Choose your level.";
    if (!f.focus.length) er.focus = "Pick at least one focus area.";
    setErrs(er);
    if (focusFirstError(er)) return;
    setF((x) => ({ ...x, notes: sanitize(x.notes, 300) }));
    setOpen(true);
  };
  const toggle = (v: string) => setF((x) => ({ ...x, focus: x.focus.includes(v) ? x.focus.filter((y) => y !== v) : [...x.focus, v] }));
  return (
    <>
      <PageHeader kicker="Counter-strategy" title="Beat the matchup" sub="Choose your fighter and the opponent. The coach builds a counter-strategy from pro footage patterns." />
      <Section>
        <form noValidate onSubmit={submit} className="panel grid gap-5 p-6 md:grid-cols-2 md:p-8">
          <CharacterSelect id="me" label="Your character" value={f.me} onChange={(v) => setF({ ...f, me: v })} error={errs.me} />
          <CharacterSelect id="opp" label="Opponent" value={f.opp} onChange={(v) => setF({ ...f, opp: v })} error={errs.opp} exclude={f.me} />
          <FieldSelect id="level" label="Your level" value={f.level} onChange={(v) => setF({ ...f, level: v })} options={["Beginner", "Intermediate", "Advanced", "Tournament"]} error={errs.level} />
          <fieldset aria-describedby={errs.focus ? "focus-err" : undefined}>
            <legend className="lbl">Focus areas</legend>
            <div className="flex flex-wrap gap-2" id="focus" tabIndex={-1}>
              {FOCUS.map((o) => (
                <label key={o} className={`cursor-pointer border px-3 py-2 font-cond text-sm font-bold uppercase tracking-wider ${f.focus.includes(o) ? "border-ember bg-ember/15 text-ember" : "border-white/15"}`}>
                  <input type="checkbox" className="sr-only" checked={f.focus.includes(o)} onChange={() => toggle(o)} />{o}
                </label>
              ))}
            </div>
            {errs.focus && <p id="focus-err" className="err">{errs.focus}</p>}
          </fieldset>
          <div className="md:col-span-2"><TextArea id="notes" label="What keeps beating you? (optional)" value={f.notes} onChange={(v) => setF({ ...f, notes: v })} placeholder="e.g. I keep getting hit by low sweeps after blocking strings" /></div>
          <div className="md:col-span-2"><button className="btn btn-primary" type="submit">Build counter-strategy</button></div>
        </form>
      </Section>
      <FeatureStatus open={open} onClose={() => setOpen(false)} title="Counter-strategy" />
    </>
  );
}

export default function CounterStrategyPage() {
  return <RequireAuth><Suspense fallback={<div className="min-h-[100svh]" aria-hidden="true" />}><Form /></Suspense></RequireAuth>;
}
