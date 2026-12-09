"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import AuthShell from "./AuthShell";
import { safeNext, signInDemo } from "@/lib/auth";
import { PASSWORD_RULES, passwordLabel, passwordScore, sanitize, useCooldownKey, validateEmail, validatePassword, validateUsername } from "@/lib/validate";
import type { FighterAction } from "../three/Fighter3D";

export default function SignupForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const next = safeNext(sp.get("next"), "/chat");
  const [f, setF] = useState({ username: "", email: "", pw: "", confirm: "", terms: false });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [phase, setPhase] = useState<"form" | "open">("form");
  const [action, setAction] = useState<FighterAction>("idle");
  const cd = useCooldownKey("signup");
  const score = passwordScore(f.pw);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cd.remaining() > 0) { setErrs({ form: `Please wait ${cd.remaining()}s before trying again.` }); return; }
    const er: Record<string, string> = {
      username: validateUsername(f.username),
      email: validateEmail(f.email),
      pw: validatePassword(f.pw),
      confirm: !f.confirm ? "Please confirm your password." : f.confirm !== f.pw ? "Passwords do not match." : "",
      terms: f.terms ? "" : "You must accept the terms to continue.",
    };
    Object.keys(er).forEach((k) => !er[k] && delete er[k]);
    setErrs(er);
    if (Object.keys(er).length) { document.getElementById(Object.keys(er)[0])?.focus(); return; }
    cd.start(5);
    setF((x) => ({ ...x, pw: "", confirm: "" }));
    setAction("bow");
    setTimeout(() => {
      setPhase("open");
      signInDemo(sanitize(f.username, 20), "player");
      setTimeout(() => router.push(next), 1500);
    }, 900);
  };

  const field = (id: keyof typeof f, label: string, type = "text", auto = "off", extra?: React.ReactNode) => (
    <div>
      <label htmlFor={id} className="lbl">{label}</label>
      <input id={id} type={type} autoComplete={auto} className="field" maxLength={type === "password" ? 128 : 254}
        value={f[id] as string} aria-invalid={!!errs[id]} aria-describedby={errs[id] ? `${id}-err` : undefined}
        onChange={(e) => setF((x) => ({ ...x, [id]: e.target.value }))} />
      {extra}
      {errs[id] && <p id={`${id}-err`} className="err">{errs[id]}</p>}
    </div>
  );

  return (
    <AuthShell kicker="New player" title="Sign up" action={action} phase={phase}>
      <p className="mb-5 border-l-2 border-gold/70 bg-gold/10 px-3 py-2 text-sm text-gold">
        Demo only: details are not saved yet. Secure database storage arrives with the backend.
      </p>
      {errs.form && <p role="alert" className="mb-3 text-[#ff9aa5]">{errs.form}</p>}
      <form noValidate onSubmit={submit} className="grid gap-4">
        {field("username", "Username", "text", "username", <p className="mt-1 text-xs text-muted">3–20 characters, letters, numbers and _ only, starts with a letter.</p>)}
        {field("email", "Email", "email", "email")}
        {field("pw", "Password", "password", "new-password",
          <div className="mt-2" aria-live="polite">
            <div className="flex gap-1" aria-hidden="true">
              {Array.from({ length: 6 }).map((_, i) => (
                <span key={i} className="h-2 flex-1 -skew-x-12" style={{ background: i < score ? (score <= 2 ? "#b3122e" : score <= 4 ? "#f07a2a" : "#c9a24a") : "#2a2523" }} />
              ))}
            </div>
            <p className="mt-1 font-cond text-xs font-bold uppercase tracking-widest text-steel">Strength: {f.pw ? passwordLabel(score) : "—"}</p>
            <ul className="mt-2 grid grid-cols-1 gap-x-4 gap-y-0.5 text-xs sm:grid-cols-2">
              {PASSWORD_RULES.map((r) => {
                const ok = r.test(f.pw);
                return <li key={r.id} className={ok ? "text-[#9fd49a]" : "text-muted"}><span aria-hidden="true">{ok ? "✓" : "•"}</span> {r.label}<span className="sr-only">{ok ? " (met)" : " (not met)"}</span></li>;
              })}
            </ul>
          </div>
        )}
        {field("confirm", "Confirm password", "password", "new-password")}
        <div>
          <label className="flex items-start gap-3 text-sm">
            <input id="terms" type="checkbox" className="mt-1 h-5 w-5 accent-[#b3122e]" checked={f.terms}
              aria-invalid={!!errs.terms} aria-describedby={errs.terms ? "terms-err" : undefined}
              onChange={(e) => setF((x) => ({ ...x, terms: e.target.checked }))} />
            <span>I agree to the demo terms: this is a student project and no data is stored.</span>
          </label>
          {errs.terms && <p id="terms-err" className="err">{errs.terms}</p>}
        </div>
        <button type="submit" className="btn btn-primary w-full" disabled={phase !== "form"}>Create account</button>
      </form>
      <p className="mt-5 text-center text-muted">Already have an account? <Link href={`/login${sp.get("next") ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-ember hover:underline">Log in</Link></p>
    </AuthShell>
  );
}
