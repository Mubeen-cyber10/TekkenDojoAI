"use client";
import { useState } from "react";
import { AdminTitle } from "@/components/admin";
import FeatureStatus from "@/components/FeatureStatus";
import { CharacterSelect, focusFirstError, TextArea } from "@/components/forms";
import { sanitize, validateUrl } from "@/lib/validate";

export default function Ingest() {
  const [f, setF] = useState({ url: "", kind: "MATCH", character: "", creator: "", notes: "" });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [open, setOpen] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = { url: validateUrl(f.url) };
    if (f.kind === "SHOWCASE" && !f.character) er.character = "Showcase videos need a character.";
    if (f.creator && !/^[\w .-]{2,40}$/.test(f.creator)) er.creator = "Creator name: 2–40 letters, numbers, spaces, . or -";
    Object.keys(er).forEach((k) => !er[k] && delete er[k]);
    setErrs(er);
    if (focusFirstError(er)) return;
    setF((x) => ({ ...x, notes: sanitize(x.notes) }));
    setOpen(true);
  };
  return (
    <>
      <AdminTitle title="Ingest footage" sub="Queue a video for the pipeline. MATCH = full pro match. SHOWCASE = single-character move showcase." />
      <form noValidate onSubmit={submit} className="panel grid max-w-3xl gap-5 p-6">
        <div>
          <label htmlFor="url" className="lbl">Video URL</label>
          <input id="url" className="field" type="url" inputMode="url" placeholder="https://…" value={f.url} maxLength={500}
            aria-invalid={!!errs.url} aria-describedby={errs.url ? "url-err" : undefined} onChange={(e) => setF({ ...f, url: e.target.value })} />
          {errs.url && <p id="url-err" className="err">{errs.url}</p>}
        </div>
        <fieldset>
          <legend className="lbl">Video type</legend>
          <div className="flex gap-2">
            {["MATCH", "SHOWCASE"].map((k) => (
              <label key={k} className={`cursor-pointer border px-5 py-2.5 font-cond font-bold uppercase tracking-widest ${f.kind === k ? "border-ember bg-ember/15 text-ember" : "border-white/15"}`}>
                <input type="radio" name="kind" value={k} className="sr-only" checked={f.kind === k} onChange={() => setF({ ...f, kind: k })} />{k}
              </label>
            ))}
          </div>
        </fieldset>
        <CharacterSelect id="character" label={f.kind === "SHOWCASE" ? "Character (required)" : "Main character (optional)"} value={f.character} onChange={(v) => setF({ ...f, character: v })} error={errs.character} />
        <div>
          <label htmlFor="creator" className="lbl">Creator / channel (optional)</label>
          <input id="creator" className="field" value={f.creator} maxLength={40} aria-invalid={!!errs.creator} aria-describedby={errs.creator ? "creator-err" : undefined} onChange={(e) => setF({ ...f, creator: e.target.value })} />
          {errs.creator && <p id="creator-err" className="err">{errs.creator}</p>}
        </div>
        <TextArea id="notes" label="Notes (optional)" value={f.notes} onChange={(v) => setF({ ...f, notes: v })} />
        <button className="btn btn-primary w-fit" type="submit">Queue for ingest</button>
      </form>
      <FeatureStatus open={open} onClose={() => setOpen(false)} title="Ingest" />
    </>
  );
}
