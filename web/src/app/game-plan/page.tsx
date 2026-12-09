"use client";
import { useState } from "react";
import FeatureStatus from "@/components/FeatureStatus";
import { CharacterSelect, FieldSelect, focusFirstError } from "@/components/forms";
import { DemoBadge, PageHeader, RequireAuth, Section } from "@/components/ui";

const EXAMPLE = [
  { r: 1, t: "Scout", plan: "Play safe mids, watch how they react to plus frames. Note their wake-up option.", risk: 30 },
  { r: 2, t: "Exploit", plan: "They mashed after blocked strings. Use frame traps and counter-hit launchers.", risk: 55 },
  { r: 3, t: "Adapt", plan: "They started sidestepping left. Switch to homing moves and low pokes.", risk: 45 },
  { r: 4, t: "Close out", plan: "Take the wall, use your safest high-damage tools, avoid unsafe lows.", risk: 35 },
];

function Form() {
  const [f, setF] = useState({ me: "", opp: "", rounds: "", tendency: "" });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [open, setOpen] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!f.me) er.me = "Choose your character.";
    if (!f.opp) er.opp = "Choose the opponent.";
    if (!f.rounds) er.rounds = "Choose the match length.";
    if (!f.tendency) er.tendency = "Choose the opponent's main habit.";
    setErrs(er);
    if (focusFirstError(er)) return;
    setOpen(true);
  };
  return (
    <>
      <PageHeader kicker="Game plan" title="Multi-round game plan" sub="A round-by-round plan that adapts as the opponent shows their patterns." />
      <Section>
        <form noValidate onSubmit={submit} className="panel grid gap-5 p-6 md:grid-cols-2 md:p-8 lg:grid-cols-4">
          <CharacterSelect id="me" label="Your character" value={f.me} onChange={(v) => setF({ ...f, me: v })} error={errs.me} />
          <CharacterSelect id="opp" label="Opponent" value={f.opp} onChange={(v) => setF({ ...f, opp: v })} error={errs.opp} />
          <FieldSelect id="rounds" label="Match length" value={f.rounds} onChange={(v) => setF({ ...f, rounds: v })} options={["First to 3 rounds", "First to 5 rounds"]} error={errs.rounds} />
          <FieldSelect id="tendency" label="Opponent habit" value={f.tendency} onChange={(v) => setF({ ...f, tendency: v })} options={["Aggressive / mashes", "Defensive / turtles", "Sidesteps a lot", "Throws a lot", "Not sure"]} error={errs.tendency} />
          <div className="md:col-span-2 lg:col-span-4"><button className="btn btn-primary" type="submit">Generate game plan</button></div>
        </form>
      </Section>
      <Section className="mt-10">
        <div className="flex items-center justify-between"><h2 className="text-3xl">Example plan</h2><DemoBadge /></div>
        <ol className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {EXAMPLE.map((r) => (
            <li key={r.r} className="panel panel-edge p-5">
              <p className="font-cond text-sm font-bold uppercase tracking-widest text-muted">Round {r.r}</p>
              <p className="font-display text-3xl text-ember">{r.t}</p>
              <p className="mt-2 text-sm text-bone/90">{r.plan}</p>
              <p className="mt-4 font-cond text-xs font-bold uppercase tracking-widest text-steel">Risk level</p>
              <div className="hbar mt-1"><span style={{ width: `${r.risk}%` }} /></div>
            </li>
          ))}
        </ol>
      </Section>
      <FeatureStatus open={open} onClose={() => setOpen(false)} title="Game plan" />
    </>
  );
}
export default function GamePlanPage() { return <RequireAuth><Form /></RequireAuth>; }
