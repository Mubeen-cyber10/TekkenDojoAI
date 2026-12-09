"use client";
import { useState } from "react";
import { AdminTitle } from "@/components/admin";
import FeatureStatus from "@/components/FeatureStatus";
import { CharacterSelect, FieldSelect, focusFirstError } from "@/components/forms";

const QUEUE = ["match_2611_r1.mp4", "match_2611_r2.mp4", "match_2614_r1.mp4", "king-showcase-12.mp4"];

export default function AnalyzeMatch() {
  const [f, setF] = useState({ video: "", p1: "", p2: "", model: "", conf: 60 });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [open, setOpen] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!f.video) er.video = "Choose a queued video.";
    if (!f.p1) er.p1 = "Choose player 1's character.";
    if (!f.p2) er.p2 = "Choose player 2's character.";
    if (!f.model) er.model = "Choose a model version.";
    setErrs(er);
    if (focusFirstError(er)) return;
    setOpen(true);
  };
  return (
    <>
      <AdminTitle title="Analyze match video" sub="Run move detection on an ingested match and write the move timeline." />
      <form noValidate onSubmit={submit} className="panel grid max-w-3xl gap-5 p-6 md:grid-cols-2">
        <div className="md:col-span-2"><FieldSelect id="video" label="Ingested video" value={f.video} onChange={(v) => setF({ ...f, video: v })} options={QUEUE} error={errs.video} /></div>
        <CharacterSelect id="p1" label="Player 1 character" value={f.p1} onChange={(v) => setF({ ...f, p1: v })} error={errs.p1} />
        <CharacterSelect id="p2" label="Player 2 character" value={f.p2} onChange={(v) => setF({ ...f, p2: v })} error={errs.p2} />
        <FieldSelect id="model" label="Model version" value={f.model} onChange={(v) => setF({ ...f, model: v })} options={["v0.3 (active)", "v0.2", "v0.1"]} error={errs.model} />
        <div>
          <label htmlFor="conf" className="lbl">Min confidence: <span className="text-ember">{f.conf}%</span></label>
          <input id="conf" type="range" min={20} max={95} step={5} value={f.conf} onChange={(e) => setF({ ...f, conf: Number(e.target.value) })} className="w-full accent-[#b3122e]" />
        </div>
        <div className="md:col-span-2"><button className="btn btn-primary" type="submit">Start analysis</button></div>
      </form>
      <FeatureStatus open={open} onClose={() => setOpen(false)} title="Match analysis" />
    </>
  );
}
