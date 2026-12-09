"use client";
import { useEffect, useRef } from "react";

/** Crosshair cursor that tightens + flashes on interactive elements.
 * Disabled on touch / coarse pointers and with reduced motion. */
export default function CustomCursor() {
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;
    document.documentElement.classList.add("has-cursor");
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY;
      const t = e.target as HTMLElement | null;
      const hot = !!t?.closest("a,button,[role=button],input,select,textarea,label,[data-cursor=hot]");
      ring.current?.classList.toggle("is-hot", hot);
    };
    const down = () => ring.current?.classList.add("is-down");
    const up = () => ring.current?.classList.remove("is-down");
    const loop = () => {
      rx += (x - rx) * 0.22; ry += (y - ry) * 0.22;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px,${y}px,0)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
    };
  }, []);

  return (
    <>
      <style>{`
        .cur-ring{position:fixed;left:0;top:0;width:34px;height:34px;margin:-17px 0 0 -17px;pointer-events:none;z-index:9999;transition:width .18s,height .18s,margin .18s}
        .cur-ring svg{width:100%;height:100%;transition:transform .25s}
        .cur-ring.is-hot{width:46px;height:46px;margin:-23px 0 0 -23px}
        .cur-ring.is-hot svg{transform:rotate(45deg)}
        .cur-ring.is-down svg{transform:scale(.7) rotate(45deg)}
        .cur-dot{position:fixed;left:0;top:0;width:6px;height:6px;margin:-3px 0 0 -3px;background:#f07a2a;pointer-events:none;z-index:10000;transform-origin:center}
        html:not(.has-cursor) .cur-ring, html:not(.has-cursor) .cur-dot{display:none}
      `}</style>
      <div ref={ring} className="cur-ring" aria-hidden="true">
        <svg viewBox="0 0 40 40" fill="none" stroke="#ebe4d8" strokeWidth="2">
          <path d="M4 12V4h8M28 4h8v8M36 28v8h-8M12 36H4v-8" stroke="#e23a52" />
          <path d="M20 9v6M20 25v6M9 20h6M25 20h6" />
        </svg>
      </div>
      <div ref={dot} className="cur-dot" aria-hidden="true" />
    </>
  );
}
