"use client";
import { useState } from "react";
import FeatureStatus from "@/components/FeatureStatus";
import { FieldSelect, focusFirstError } from "@/components/forms";
import { PageHeader, RequireAuth, Section } from "@/components/ui";

const SLIDERS = [
  { id: "aggr", label: "Aggression", lo: "Patient", hi: "All-in" },
  { id: "range", label: "Preferred range", lo: "Close", hi: "Far" },
  { id: "exec", label: "Execution comfort", lo: "Simple inputs", hi: "Hard combos" },
  { id: "risk", label: "Risk appetite", lo: "Safe", hi: "Gambler" },
] as const;

function Form() {
  const [v, setV] = useState<Record<string, number>>({ aggr: 50, range: 50, exec: 50, risk: 50 });
  const [exp, setExp] = useState("");
  const [style, setStyle] = useState("");
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [open, setOpen] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!exp) er.exp = "Choose your experience.";
    if (!style) er.style = "Choose a play style you like.";
    setErrs(er);
    if (focusFirstError(er)) return;
    setOpen(true);
  };
  return (
    <>
      <PageHeader kicker="Recommendation" title="Find your main" sub="Tell us how you like to play. We match you with fighters that suit your style." />
      <Section>
        <form noValidate onSubmit={submit} className="panel grid gap-6 p-6 md:grid-cols-2 md:p-8">
          {SLIDERS.map((s) => (
            <div key={s.id}>
              <label htmlFor={s.id} className="lbl">{s.label}: <span className="text-ember">{v[s.id]}</span></label>
              <input id={s.id} type="range" min={0} max={100} step={5} value={v[s.id]} onChange={(e) => setV({ ...v, [s.id]: Number(e.target.value) })}
                className="w-full accent-[#b3122e]" aria-valuetext={`${v[s.id]} out of 100`} />
              <div className="flex justify-between text-xs text-muted"><span>{s.lo}</span><span>{s.hi}</span></div>
            </div>
          ))}
          <FieldSelect id="exp" label="Your experience" value={exp} onChange={setExp} options={["New to Tekken", "Casual", "Ranked regular", "Tournament player"]} error={errs.exp} />
          <FieldSelect id="style" label="Style you enjoy" value={style} onChange={setStyle} options={["Grappler", "Rushdown", "Mix-up", "Stance", "Zoner", "Counter-hitter", "All-rounder", "No preference"]} error={errs.style} />
          <div className="md:col-span-2"><button className="btn btn-primary" type="submit">Recommend characters</button></div>
        </form>
      </Section>
      <FeatureStatus open={open} onClose={() => setOpen(false)} title="Character recommendation" />
    </>
  );
}
export default function RecommendPage() { return <RequireAuth><Form /></RequireAuth>; }
