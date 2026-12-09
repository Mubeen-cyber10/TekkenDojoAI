"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Footer() {
  const path = usePathname();
  if (path?.startsWith("/admin")) return null;
  return (
    <footer className="relative mt-24 border-t border-white/5 bg-char/80">
      <div className="slash-divider" />
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="font-display text-2xl">Tekken <span className="text-crimson-hi">Dojo</span> AI</p>
          <p className="mt-2 max-w-md text-muted">
            Esports analytics and coaching built from professional match footage: patterns, counter-strategies and game plans.
          </p>
        </div>
        <div>
          <p className="font-cond text-sm font-bold uppercase tracking-widest text-steel">Explore</p>
          <ul className="mt-3 space-y-2 text-muted">
            <li><Link className="hover:text-ember" href="/characters">Characters</Link></li>
            <li><Link className="hover:text-ember" href="/how-it-works">How It Works</Link></li>
            <li><Link className="hover:text-ember" href="/about">About</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-cond text-sm font-bold uppercase tracking-widest text-steel">Coach tools</p>
          <ul className="mt-3 space-y-2 text-muted">
            <li><Link className="hover:text-ember" href="/chat">Coaching Chat</Link></li>
            <li><Link className="hover:text-ember" href="/insights">Insights</Link></li>
            <li><Link className="hover:text-ember" href="/admin/login">Admin</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/5 py-5 text-center text-sm text-muted">
        Unofficial FYP project. Not affiliated with Bandai Namco.
      </div>
    </footer>
  );
}
