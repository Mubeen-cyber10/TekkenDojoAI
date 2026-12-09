"use client";
import Link from "next/link";
import { useState } from "react";
import AuthShell from "@/components/auth/AuthShell";
import { useCooldownKey, validateEmail } from "@/lib/validate";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [err, setErr] = useState("");
  const [sent, setSent] = useState(false);
  const cd = useCooldownKey("forgot");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cd.remaining() > 0) { setErr(`Please wait ${cd.remaining()}s before requesting again.`); return; }
    const er = validateEmail(email); setErr(er);
    if (er) return;
    cd.start(30); setSent(true);
  };
  return (
    <AuthShell kicker="Account recovery" title="Forgot password" action="idle" phase="form">
      {sent ? (
        <div role="status">
          <p className="font-display text-3xl">Check your inbox</p>
          <p className="mt-2 text-muted">If an account exists for that email, a reset link would be sent. In this demo no email is sent, because there is no backend yet.</p>
          <Link href="/login" className="btn btn-primary mt-6">Back to login</Link>
        </div>
      ) : (
        <form noValidate onSubmit={submit} className="space-y-4">
          <p className="text-muted">Enter the email you signed up with. We will send you a link to reset your password.</p>
          <div>
            <label htmlFor="email" className="lbl">Email</label>
            <input id="email" type="email" autoComplete="email" className="field" value={email} maxLength={254}
              aria-invalid={!!err} aria-describedby={err ? "email-err" : undefined} onChange={(e) => setEmail(e.target.value)} />
            {err && <p id="email-err" className="err">{err}</p>}
          </div>
          <button className="btn btn-primary w-full" type="submit">Send reset link</button>
          <p className="text-center text-muted"><Link href="/login" className="text-ember hover:underline">Back to login</Link></p>
        </form>
      )}
    </AuthShell>
  );
}
