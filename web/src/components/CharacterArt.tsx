import Image from "next/image";
import type { Character } from "@/data/characters";

function hexA(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

/** Original neutral silhouette: shown when no image is provided (no lookalikes). */
export function Silhouette({ className = "" }: { className?: string }) {
  return (
    <div className={`flex h-full w-full flex-col items-center justify-end ${className}`}>
      <svg viewBox="0 0 100 160" className="h-[82%] w-auto opacity-60" aria-hidden="true">
        <defs>
          <linearGradient id="sil" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#3a3330" /><stop offset="1" stopColor="#141212" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="22" r="13" fill="url(#sil)" />
        <path d="M30 42 Q50 34 70 42 L78 92 L66 94 L62 160 L52 160 L50 108 L48 160 L38 160 L34 94 L22 92 Z" fill="url(#sil)" />
      </svg>
      <p className="mb-3 font-cond text-xs font-bold uppercase tracking-widest text-muted">Image coming soon</p>
    </div>
  );
}

/**
 * Background-removed character cut-out placed into the theme:
 * contact shadow, subtle rim light in the character's accent colour.
 */
export default function CharacterArt({
  c, variant = "card", priority = false, className = "",
}: { c: Character; variant?: "card" | "full" | "thumb"; priority?: boolean; className?: string }) {
  if (!c.hasImage) return <Silhouette className={className} />;
  const src = variant === "full" ? `/characters/${c.id}.webp` : variant === "thumb" ? `/characters/${c.id}-thumb.webp` : `/characters/${c.id}-card.webp`;
  const dims = variant === "full" ? { w: 900, h: 1600 } : variant === "thumb" ? { w: 200, h: 200 } : { w: 600, h: 800 };
  const rim = `drop-shadow(-3px -1px 0 ${hexA(c.accent, 0.35)}) drop-shadow(4px 0 10px ${hexA(c.accent, 0.28)}) drop-shadow(0 18px 24px rgba(0,0,0,.55))`;
  return (
    <div className={`relative h-full w-full ${className}`}>
      {variant !== "thumb" && (
        <div aria-hidden="true" className="absolute bottom-[1%] left-1/2 h-[6%] w-[70%] -translate-x-1/2 rounded-[50%]"
          style={{ background: "radial-gradient(closest-side, rgba(0,0,0,.85), rgba(0,0,0,0))" }} />
      )}
      <Image
        src={src}
        alt={`${c.name} character art`}
        width={dims.w}
        height={dims.h}
        priority={priority}
        unoptimized
        sizes={variant === "full" ? "(max-width: 768px) 90vw, 45vw" : variant === "thumb" ? "80px" : "(max-width: 768px) 50vw, 20vw"}
        className={`relative h-full w-full ${variant === "full" ? "object-contain object-bottom" : "object-cover object-top"}`}
        style={{ filter: rim }}
        data-character={c.id}
      />
    </div>
  );
}
