"use client";
export function AdminTitle({ title, sub, kicker = "Admin" }: { title: string; sub?: string; kicker?: string }) {
  return (
    <div className="mb-6">
      <span className="slash-tag"><span>{kicker}</span></span>
      <h1 className="mt-3 text-4xl md:text-5xl">{title}</h1>
      {sub && <p className="mt-2 max-w-2xl text-muted">{sub}</p>}
    </div>
  );
}

export function StatusPill({ s }: { s: "ok" | "running" | "failed" | "queued" | "idle" }) {
  const map = {
    ok: "border-[#6fae6a] text-[#9fd49a]",
    running: "border-ember text-ember",
    failed: "border-crimson-hi text-[#ff9aa5]",
    queued: "border-steel text-steel",
    idle: "border-white/20 text-muted",
  } as const;
  const label = { ok: "Healthy", running: "Running", failed: "Failed", queued: "Queued", idle: "Idle" }[s];
  return <span className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-cond text-xs font-bold uppercase tracking-widest ${map[s]}`}><span className={`h-1.5 w-1.5 ${s === "running" ? "animate-pulse" : ""} bg-current`} aria-hidden="true" />{label}</span>;
}
