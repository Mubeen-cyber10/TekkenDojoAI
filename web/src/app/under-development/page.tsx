import type { Metadata } from "next";
import Link from "next/link";
import ArenaBackground from "@/components/ArenaBackground";
import FighterIdle from "@/components/FighterIdle";

export const metadata: Metadata = { title: "Under Development" };

export default function UnderDevelopment() {
  return (
    <section className="relative flex min-h-[100svh] items-center justify-center overflow-hidden px-4 pt-20">
      <ArenaBackground />
      <div className="panel panel-edge relative grid w-full max-w-3xl items-center gap-6 p-8 md:grid-cols-[auto_1fr] md:p-12">
        <div className="flex justify-center"><FighterIdle size={150} /></div>
        <div>
          <span className="slash-tag"><span>Under development</span></span>
          <h1 className="mt-4 text-5xl md:text-6xl">Still in training</h1>
          <p className="mt-3 text-muted">This part of Tekken Dojo AI is being built. The interface is ready; results arrive when the analysis backend and trained model are connected.</p>
          <div className="mt-5 hbar !h-4" role="progressbar" aria-valuenow={62} aria-valuemin={0} aria-valuemax={100} aria-label="Build progress"><span style={{ width: "62%" }} /></div>
          <p className="mt-2 font-cond text-sm uppercase tracking-widest text-muted">Build progress 62%</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/" className="btn btn-primary">Back home</Link>
            <Link href="/how-it-works" className="btn btn-ghost">How it works</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
