"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { RequireAuth } from "@/components/ui";
import { signOutDemo, useSession } from "@/lib/auth";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: "▣" },
  { href: "/admin/ingest", label: "Ingest Footage", icon: "⇩" },
  { href: "/admin/analyze", label: "Analyze Match Video", icon: "◉" },
  { href: "/admin/patterns", label: "Mine Patterns", icon: "⌬" },
  { href: "/admin/dataset", label: "Training Dataset", icon: "▤" },
  { href: "/admin/models", label: "Model Management", icon: "◈" },
  { href: "/admin/matches", label: "Manage Match Data", icon: "☰" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { session } = useSession();
  const [open, setOpen] = useState(false);
  return (
    <RequireAuth role="admin">
      <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
        <aside className={`fixed inset-y-0 left-0 z-50 w-[260px] border-r border-white/10 bg-char transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`} aria-label="Admin navigation">
          <div className="flex h-16 items-center gap-2 border-b border-white/10 px-5">
            <span className="h-3 w-3 animate-pulse bg-crimson" aria-hidden="true" />
            <Link href="/admin" className="font-display text-xl">Control <span className="text-crimson-hi">Room</span></Link>
          </div>
          <nav className="p-3">
            <ul className="space-y-1">
              {NAV.map((n) => {
                const act = n.href === "/admin" ? path === "/admin" : path?.startsWith(n.href);
                return (
                  <li key={n.href}>
                    <Link href={n.href} onClick={() => setOpen(false)} aria-current={act ? "page" : undefined}
                      className={`flex items-center gap-3 px-3 py-2.5 font-cond font-bold uppercase tracking-wider transition-colors ${act ? "bg-crimson/20 text-ember shadow-[inset_3px_0_0_#b3122e]" : "text-bone hover:bg-white/5"}`}>
                      <span aria-hidden="true" className="w-5 text-center text-steel">{n.icon}</span>{n.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="absolute inset-x-0 bottom-0 border-t border-white/10 p-4">
            <p className="font-cond text-sm uppercase tracking-widest text-muted">Signed in: <span className="text-bone">{session?.name}</span></p>
            <div className="mt-3 flex gap-2">
              <Link href="/" className="btn btn-ghost flex-1 !px-2 !text-xs">Site</Link>
              <button className="btn btn-ghost flex-1 !px-2 !text-xs" onClick={() => { signOutDemo(); router.push("/admin/login"); }}>Sign out</button>
            </div>
          </div>
        </aside>
        {open && <button aria-label="Close menu" className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setOpen(false)} />}
        <div className="min-w-0">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-ink/90 px-4 backdrop-blur md:px-8">
            <button className="btn btn-ghost !px-3 lg:hidden" aria-label="Open admin menu" aria-expanded={open} onClick={() => setOpen(true)}>☰</button>
            <p className="font-cond text-sm font-bold uppercase tracking-[.2em] text-muted">Tekken Dojo AI · Admin</p>
            <span className="border border-gold/50 px-2 py-0.5 font-cond text-[11px] font-bold uppercase tracking-[.16em] text-gold">Demo data</span>
          </header>
          <div className="p-4 md:p-8">{children}</div>
        </div>
      </div>
    </RequireAuth>
  );
}
