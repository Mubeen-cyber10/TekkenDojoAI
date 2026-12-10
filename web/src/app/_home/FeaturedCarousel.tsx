"use client";
import Link from "next/link";
import { useRef } from "react";
import { characters } from "@/data/characters";
import CharacterArt from "@/components/CharacterArt";

const FEATURED = ["king", "law", "claudio", "xiaoyu", "jin-kazama", "nina-williams", "hwoarang", "paul-phoenix"];

export default function FeaturedCarousel() {
  const track = useRef<HTMLUListElement>(null);
  const list = FEATURED.map((id) => characters.find((c) => c.id === id)!).filter(Boolean);
  const scroll = (dir: number) => track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <div className="relative mt-8">
      <div className="mb-3 hidden justify-end gap-2 md:flex">
        <button className="btn btn-ghost !px-4" aria-label="Previous fighters" onClick={() => scroll(-1)}>←</button>
        <button className="btn btn-ghost !px-4" aria-label="Next fighters" onClick={() => scroll(1)}>→</button>
      </div>
      <ul ref={track} className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [scrollbar-width:thin]" aria-label="Featured characters">
        {list.map((c) => (
          <li key={c.id} className="snap-start">
            <Link href={`/characters/${c.id}`} className="group relative block h-[340px] w-[230px] overflow-hidden border border-white/10 bg-char transition-transform hover:-translate-y-1">
              <div className="absolute inset-0" style={{ background: `radial-gradient(circle at 50% 30%, ${c.accent}33, transparent 65%)` }} aria-hidden="true" />
              <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-105"><CharacterArt c={c} /></div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/80 to-transparent p-4 pt-14">
                <p className="font-display text-2xl leading-none">{c.name}</p>
                <p className="mt-1 font-cond text-sm font-bold uppercase tracking-widest text-ember">{c.archetype}</p>
              </div>
              <span className="absolute left-0 top-0 h-1 w-0 bg-crimson transition-all duration-300 group-hover:w-full" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
