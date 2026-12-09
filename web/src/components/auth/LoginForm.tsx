"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import AuthShell from "./AuthShell";
import { isDemoWrongLogin, safeNext, signInDemo } from "@/lib/auth";
import { sanitize, useCooldownKey, validateEmail, validateLoginPassword } from "@/lib/validate";
import type { FighterAction } from "../three/Fighter3D";

export default function LoginForm({ admin = false }: { admin?: boolean }) {
  const router = useRouter();
  const sp = useSearchParams();
  const next = safeNext(sp.get("next"), admin ? "/admin" : "/chat");
  const gated = sp.get("gate") === "1";
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [errs, setErrs] = useState<{ email?: string; pw?: string; form?: string }>({});
  const [phase, setPhase] = useState<"form" | "punch" | "shatter" | "open">("form");
  const [action, setAction] = useState<FighterAction>("idle");
  const [cool, setCool] = useState(0);
  const fails = useRef(0);
  const cd = useCooldownKey(admin ? "admin-login" : "login");
  const emailRef = useRef<HTMLInputElement>(null);
  const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    setCool(cd.remaining());
    const id = setInterval(() => setCool(cd.remaining()), 500);
    return () => clearInterval(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phase !== "form" || cool > 0) return;
    const ee = validateEmail(email), pe = validateLoginPassword(pw);
    setErrs({ email: ee, pw: pe });
    if (ee || pe) { (ee ? emailRef.current : document.getElementById("pw"))?.focus(); return; }
    const wrong = isDemoWrongLogin(email, pw);
    setPw(""); // never keep the password around longer than needed
    if (wrong) {
      fails.current += 1;
      if (fails.current >= 3) { cd.start(15); fails.current = 0; }
      if (reduce) { setErrs({ form: "Wrong details. Try again." }); return; }
      setErrs({});
      setPhase("punch"); setAction("punch");
    } else {
      setAction("bow");
      setTimeout(() => {
        setPhase("open");
        signInDemo(sanitize(email.split("@")[0], 40), admin ? "admin" : "player");
        setTimeout(() => router.push(next), reduce ? 50 : 1500);
      }, reduce ? 0 : 900);
    }
  };

  return (
    <AuthShell admin={admin} kicker={admin ? "Control room" : "Player login"} title={admin ? "Admin login" : "Log in"}
      action={action} phase={phase}
      onImpact={() => setPhase("shatter")}
      onShatterDone={() => { setPhase("form"); setAction("idle"); setErrs({ form: "Wrong details. Try again." }); setTimeout(() => emailRef.current?.focus(), 400); }}>
      {gated && !errs.form && (
        <p className="mb-4 border-l-2 border-ember bg-ember/10 px-3 py-2 text-sm">Sign in to continue. You will return to the page you wanted.</p>
      )}
      {errs.form && (
        <p role="alert" data-testid="login-error" className="mb-4 border-l-4 border-crimson bg-crimson/15 px-3 py-2 font-cond text-lg font-bold uppercase tracking-wider text-[#ff9aa5]">{errs.form}</p>
      )}
      <form noValidate onSubmit={submit} className="space-y-4" aria-describedby="demo-hint">
        <div>
          <label htmlFor="email" className="lbl">Email</label>
          <input ref={emailRef} id="email" type="email" autoComplete="email" className="field" value={email} maxLength={254}
            aria-invalid={!!errs.email} aria-describedby={errs.email ? "email-err" : undefined}
            onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          {errs.email && <p id="email-err" className="err">{errs.email}</p>}
        </div>
        <div>
          <label htmlFor="pw" className="lbl">Password</label>
          <div className="relative">
            <input id="pw" type={show ? "text" : "password"} autoComplete="current-password" className="field pr-20" value={pw} maxLength={128}
              aria-invalid={!!errs.pw} aria-describedby={errs.pw ? "pw-err" : undefined} onChange={(e) => setPw(e.target.value)} />
            <button type="button" className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 font-cond text-xs font-bold uppercase tracking-widest text-steel hover:text-ember"
              onClick={() => setShow((v) => !v)} aria-pressed={show}>{show ? "Hide" : "Show"}</button>
          </div>
          {errs.pw && <p id="pw-err" className="err">{errs.pw}</p>}
        </div>
        {!admin && (
          <div className="flex justify-end"><Link href="/forgot-password" className="text-sm text-steel underline-offset-4 hover:text-ember hover:underline">Forgot password?</Link></div>
        )}
        <button type="submit" className="btn btn-primary w-full" disabled={phase !== "form" || cool > 0}>
          {cool > 0 ? `Too many attempts. Wait ${cool}s` : admin ? "Enter control room" : "Log in"}
        </button>
      </form>
      <p id="demo-hint" className="mt-5 border border-dashed border-gold/40 bg-gold/5 px-3 py-2 text-xs leading-relaxed text-gold">
        Demo note: any valid email and any password of 8 or more characters logs in. To see the wrong-details path, use an email starting with
        &quot;wrong&quot; or &quot;fail&quot;, or the password <code className="font-bold">wrong1234!</code>. Nothing you type is saved.
      </p>
      {!admin && (
        <p className="mt-5 text-center text-muted">New here? <Link href={`/signup${sp.get("next") ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-ember hover:underline">Create an account</Link></p>
      )}
    </AuthShell>
  );
}
