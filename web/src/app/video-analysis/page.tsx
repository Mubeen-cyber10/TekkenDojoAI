"use client";
import { useRef, useState } from "react";
import FeatureStatus from "@/components/FeatureStatus";
import { CharacterSelect } from "@/components/forms";
import { DemoBadge, PageHeader, RequireAuth, Section } from "@/components/ui";

const MAX_SEC = 120, MAX_MB = 200;
const OK_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

function readDuration(file: File) {
  return new Promise<number>((res, rej) => {
    const url = URL.createObjectURL(file);
    const v = document.createElement("video");
    v.preload = "metadata";
    v.onloadedmetadata = () => { URL.revokeObjectURL(url); res(v.duration); };
    v.onerror = () => { URL.revokeObjectURL(url); rej(new Error("unreadable")); };
    v.src = url;
  });
}

function Upload() {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<{ name: string; size: number; dur: number } | null>(null);
  const [err, setErr] = useState("");
  const [drag, setDrag] = useState(false);
  const [me, setMe] = useState("");
  const [pct, setPct] = useState<number | null>(null);
  const [open, setOpen] = useState(false);

  const accept = async (f?: File) => {
    setErr(""); setFile(null); setPct(null);
    if (!f) return;
    if (!OK_TYPES.includes(f.type)) { setErr("Use an MP4, WebM or MOV video file."); return; }
    if (f.size > MAX_MB * 1024 * 1024) { setErr(`File is too large. Maximum is ${MAX_MB} MB.`); return; }
    try {
      const d = await readDuration(f);
      if (!isFinite(d) || d <= 0) { setErr("Could not read the video length."); return; }
      if (d > MAX_SEC) { setErr(`Clip is ${Math.round(d)}s long. The maximum is 2 minutes (120s). Trim it and try again.`); return; }
      setFile({ name: f.name.replace(/[<>]/g, "").slice(0, 80), size: f.size, dur: d });
    } catch { setErr("This video could not be read. Try another file."); }
  };

  const analyse = () => {
    if (!file) { setErr("Choose a video first."); return; }
    if (!me) { setErr("Choose which character you played."); document.getElementById("me")?.focus(); return; }
    setPct(0);
    let p = 0;
    const id = setInterval(() => { p = Math.min(100, p + 8 + Math.random() * 12); setPct(p); if (p >= 100) { clearInterval(id); setOpen(true); } }, 160);
  };

  return (
    <>
      <PageHeader kicker="Video analysis" title="Analyse your clip" sub="Upload a short match clip (up to 2 minutes). The analyser will detect moves and build a timeline. Files stay on your device in this demo." />
      <Section className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="panel p-6">
          <div
            role="button" tabIndex={0} aria-describedby="drop-help"
            onClick={() => input.current?.click()} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), input.current?.click())}
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); accept(e.dataTransfer.files?.[0]); }}
            className={`flex min-h-[240px] flex-col items-center justify-center border-2 border-dashed p-6 text-center transition-colors ${drag ? "border-ember bg-ember/10" : "border-white/20 hover:border-crimson"}`}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#f07a2a" strokeWidth="1.6" aria-hidden="true"><path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" /></svg>
            <p className="mt-3 font-display text-2xl">Drop your clip here</p>
            <p id="drop-help" className="mt-1 text-muted">or click to browse. MP4, WebM or MOV, max 2 minutes, max {MAX_MB} MB.</p>
          </div>
          <input ref={input} type="file" tabIndex={-1} accept={OK_TYPES.join(",")} className="sr-only" aria-label="Choose video file" onChange={(e) => accept(e.target.files?.[0])} />
          {err && <p role="alert" className="err mt-3">{err}</p>}
          {file && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border border-white/10 bg-ink p-3 font-cond">
              <span className="truncate font-semibold">{file.name}</span>
              <span className="text-muted">{(file.size / 1048576).toFixed(1)} MB · {Math.round(file.dur)}s</span>
            </div>
          )}
          <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
            <CharacterSelect id="me" label="Character you played" value={me} onChange={setMe} />
            <button className="btn btn-primary" onClick={analyse} disabled={pct !== null && pct < 100}>Analyse clip</button>
          </div>
          {pct !== null && (
            <div className="mt-4">
              <div className="mb-1 flex justify-between font-cond text-sm font-bold uppercase tracking-widest"><span>Uploading</span><span>{Math.round(pct)}%</span></div>
              <div className="hbar !h-4" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label="Upload progress"><span style={{ width: `${pct}%` }} /></div>
            </div>
          )}
        </div>
        <div className="panel p-6">
          <div className="flex items-center justify-between"><h2 className="text-3xl">Move timeline</h2><DemoBadge label="Placeholder" /></div>
          <p className="mt-2 text-sm text-muted">Detected moves will appear here, frame by frame, after analysis.</p>
          <div className="relative mt-6 h-36 border border-white/10 bg-ink" aria-hidden="true">
            <div className="absolute inset-x-0 top-1/2 h-px bg-white/15" />
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="absolute top-1/2 h-10 w-2 -translate-y-1/2 animate-pulse bg-ash-2" style={{ left: `${6 + i * 7.6}%`, animationDelay: `${i * 0.1}s` }} />
            ))}
            {[0, 30, 60, 90, 120].map((s) => <span key={s} className="absolute bottom-1 -translate-x-1/2 font-cond text-xs text-muted" style={{ left: `${(s / 120) * 92 + 4}%` }}>{s}s</span>)}
          </div>
          <ul className="mt-4 space-y-2 text-sm text-muted">
            <li>• Max clip length: 2 minutes</li><li>• One match per clip works best</li><li>• Higher resolution gives better detection</li>
          </ul>
        </div>
      </Section>
      <FeatureStatus open={open} onClose={() => { setOpen(false); setPct(null); }} title="Video analysis" />
    </>
  );
}
export default function VideoAnalysisPage() { return <RequireAuth><Upload /></RequireAuth>; }
