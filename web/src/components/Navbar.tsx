"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { signOutDemo, useSession } from "@/lib/auth";

const PUBLIC = [
  { href: "/", label: "Home" },
  { href: "/characters", label: "Characters" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/about", label: "About" },
];
const TOOLS = [
  { href: "/chat", label: "Coaching Chat" },
  { href: "/counter-strategy", label: "Counter-Strategy" },
  { href: "/game-plan", label: "Game Plan" },
  { href: "/recommend", label: "Recommendation" },
  { href: "/insights", label: "Insights" },
  { href: "/video-analysis", label: "Video Analysis" },
];

export function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2" aria-label="Tekken Dojo AI home">
      <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true">
        <polygon points="4,6 36,6 30,34 10,34" fill="#141212" stroke="#b3122e" strokeWidth="2" />
        <path d="M11 12 L29 12 L26 17 L22 17 L19 30 L15 30 L18 17 L13 17 Z" fill="#ebe4d8" />
        <path d="M27 20 L33 9" stroke="#f07a2a" strokeWidth="2.5" />
      </svg>
      <span className="font-display text-xl leading-none tracking-wide">
        Tekken <span className="text-crimson-hi">Dojo</span> AI
      </span>
    </Link>
  );
}

export default function Navbar() {
  const path = usePathname();
  const router = useRouter();
  const { session, ready } = useSession();
  const [open, setOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => { setOpen(false); setToolsOpen(false); }, [path]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 10);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  if (path?.startsWith("/admin")) return null;
  const active = (h: string) => (h === "/" ? path === "/" : path?.startsWith(h));

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors ${scrolled ? "bg-ink/90 backdrop-blur-md border-b border-white/5" : "bg-gradient-to-b from-ink/90 to-transparent"}`}>
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-6" aria-label="Main">
        <Logo />
        <ul className="hidden items-center gap-1 lg:flex">
          {PUBLIC.map((l) => (
            <li key={l.href}>
              <Link href={l.href} aria-current={active(l.href) ? "page" : undefined}
                className={`relative px-3 py-2 font-cond text-sm font-bold uppercase tracking-[.14em] transition-colors hover:text-ember ${active(l.href) ? "text-ember" : "text-bone"}`}>
                {l.label}
                {active(l.href) && <span className="absolute inset-x-3 -bottom-0.5 h-0.5 -skew-x-12 bg-crimson" />}
              </Link>
            </li>
          ))}
          <li className="relative">
            <button type="button" aria-expanded={toolsOpen} aria-haspopup="true" onClick={() => setToolsOpen((v) => !v)}
              className="px-3 py-2 font-cond text-sm font-bold uppercase tracking-[.14em] text-bone hover:text-ember">
              Coach Tools ▾
            </button>
            {toolsOpen && (
              <ul className="panel absolute right-0 top-11 w-60 p-2 shadow-2xl">
                {TOOLS.map((t) => (
                  <li key={t.href}>
                    <Link href={t.href} className="flex items-center justify-between px-3 py-2 font-cond font-semibold uppercase tracking-wider text-bone hover:bg-crimson/20 hover:text-ember">
                      {t.label}
                      {ready && !session && <span aria-label="sign in required" className="text-xs text-muted">🔒</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </li>
        </ul>
        <div className="hidden items-center gap-2 lg:flex">
          {ready && session ? (
            <>
              <Link href="/account" className="font-cond text-sm font-bold uppercase tracking-wider text-steel hover:text-ember">
                {session.name}
              </Link>
              <button className="btn btn-ghost !px-4 !py-2" onClick={() => { signOutDemo(); router.push("/"); }}>Sign out</button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost !px-4 !py-2">Log in</Link>
              <Link href="/signup" className="btn btn-primary !px-4 !py-2">Sign up</Link>
            </>
          )}
        </div>
        <button className="btn btn-ghost !px-3 lg:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          <span aria-hidden="true" className="font-display text-lg">{open ? "✕" : "☰"}</span>
        </button>
      </nav>
      {open && (
        <div className="border-t border-white/5 bg-ink/95 px-4 pb-6 pt-2 lg:hidden">
          <ul className="grid gap-1">
            {[...PUBLIC, ...TOOLS].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={`block px-3 py-3 font-cond text-base font-bold uppercase tracking-widest ${active(l.href) ? "text-ember" : "text-bone"}`}>{l.label}</Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex gap-2">
            {ready && session ? (
              <>
                <Link href="/account" className="btn btn-ghost flex-1">My Account</Link>
                <button className="btn btn-primary flex-1" onClick={() => { signOutDemo(); router.push("/"); }}>Sign out</button>
              </>
            ) : (
              <>
                <Link href="/login" className="btn btn-ghost flex-1">Log in</Link>
                <Link href="/signup" className="btn btn-primary flex-1">Sign up</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
