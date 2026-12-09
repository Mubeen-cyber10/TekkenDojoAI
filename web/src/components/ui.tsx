"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useSession } from "@/lib/auth";
import ArenaBackground from "./ArenaBackground";

export function DemoBadge({ label = "Demo data", className = "" }: { label?: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 border border-gold/50 bg-gold/10 px-2 py-0.5 font-cond text-[11px] font-bold uppercase tracking-[.16em] text-gold ${className}`}>
      <span className="h-1.5 w-1.5 rotate-45 bg-gold" aria-hidden="true" />
      {label}
    </span>
  );
}

export function PageHeader({ kicker, title, sub, children }: { kicker?: string; title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden pb-10 pt-28 md:pt-32">
      <ArenaBackground intensity={0.6} />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-ink" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-4 md:px-6">
        {kicker && <span className="slash-tag"><span>{kicker}</span></span>}
        <h1 className="text-shadow-hard mt-4 text-5xl md:text-7xl">{title}</h1>
        {sub && <p className="mt-4 max-w-2xl text-lg text-muted">{sub}</p>}
        {children}
      </div>
    </section>
  );
}

export function Section({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`mx-auto max-w-7xl px-4 md:px-6 ${className}`}>{children}</section>;
}

export function StatBar({ label, value, color }: { label: string; value: number; color?: string }) {
  return (
    <div>
      <div className="mb-1 flex justify-between font-cond text-sm font-bold uppercase tracking-widest">
        <span className="text-steel">{label}</span><span>{value}</span>
      </div>
      <div className="hbar" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} aria-label={label}>
        <span style={{ width: `${value}%`, ...(color ? { background: `linear-gradient(90deg, #f6c35a, ${color})` } : {}) }} />
      </div>
    </div>
  );
}

export function Spinner({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" className="flex items-center gap-3 font-cond uppercase tracking-widest text-muted">
      <span className="h-5 w-5 animate-spin border-2 border-crimson border-t-transparent" aria-hidden="true" />
      {label}…
    </div>
  );
}

/** Login gate: redirects to /login?next=<current> when not signed in. */
export function RequireAuth({ children, role = "player" }: { children: React.ReactNode; role?: "player" | "admin" }) {
  const { session, ready } = useSession();
  const router = useRouter();
  const path = usePathname();
  const ok = !!session && (role === "player" || session.role === "admin");
  useEffect(() => {
    if (!ready || ok) return;
    const loginPath = role === "admin" ? "/admin/login" : "/login";
    router.replace(`${loginPath}?next=${encodeURIComponent(path || "/")}&gate=1`);
  }, [ready, ok, role, router, path]);

  if (!ready) {
    return <div className="flex min-h-[70vh] items-center justify-center pt-20"><Spinner label="Checking session" /></div>;
  }
  if (!ok) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-4 pt-20">
        <div className="panel max-w-md p-8 text-center">
          <p className="font-display text-3xl">Sign in to continue</p>
          <p className="mt-2 text-muted">This coaching tool is for signed-in players. Taking you to the login page…</p>
          <div className="mt-5 flex justify-center gap-2">
            <Link className="btn btn-primary" href={`${role === "admin" ? "/admin/login" : "/login"}?next=${encodeURIComponent(path || "/")}`}>Log in</Link>
            {role === "player" && <Link className="btn btn-ghost" href={`/signup?next=${encodeURIComponent(path || "/")}`}>Sign up</Link>}
          </div>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="panel p-8 text-center">
      <p className="font-display text-2xl">{title}</p>
      <p className="mt-2 text-muted">{body}</p>
    </div>
  );
}
