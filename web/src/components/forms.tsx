"use client";
import { characters } from "@/data/characters";

export function CharacterSelect({ id, label, value, onChange, error, exclude }: { id: string; label: string; value: string; onChange: (v: string) => void; error?: string; exclude?: string }) {
  return (
    <div>
      <label htmlFor={id} className="lbl">{label}</label>
      <select id={id} className="field" value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined}>
        <option value="">Select a fighter…</option>
        {characters.map((c) => <option key={c.id} value={c.id} disabled={c.id === exclude}>{c.name}</option>)}
      </select>
      {error && <p id={`${id}-err`} className="err">{error}</p>}
    </div>
  );
}

export function FieldSelect({ id, label, value, onChange, options, error }: { id: string; label: string; value: string; onChange: (v: string) => void; options: string[]; error?: string }) {
  return (
    <div>
      <label htmlFor={id} className="lbl">{label}</label>
      <select id={id} className="field" value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined}>
        <option value="">Choose…</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
      {error && <p id={`${id}-err`} className="err">{error}</p>}
    </div>
  );
}

export function TextArea({ id, label, value, onChange, max = 300, error, placeholder }: { id: string; label: string; value: string; onChange: (v: string) => void; max?: number; error?: string; placeholder?: string }) {
  return (
    <div>
      <label htmlFor={id} className="lbl">{label}</label>
      <textarea id={id} className="field min-h-[96px]" maxLength={max} value={value} placeholder={placeholder}
        aria-invalid={!!error} aria-describedby={`${id}-count${error ? ` ${id}-err` : ""}`} onChange={(e) => onChange(e.target.value)} />
      <div className="flex justify-between"><span>{error && <span id={`${id}-err`} className="err">{error}</span>}</span><span id={`${id}-count`} className="text-xs text-muted">{value.length}/{max}</span></div>
    </div>
  );
}

export function focusFirstError(errs: Record<string, string | undefined>) {
  const k = Object.keys(errs).find((x) => errs[x]);
  if (k) document.getElementById(k)?.focus();
  return !!k;
}
