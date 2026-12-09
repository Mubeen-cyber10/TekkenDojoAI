"use client";
import { useEffect, useRef } from "react";

/**
 * Procedural arena atmosphere on a single canvas: drifting smoke puffs,
 * rising embers and a slow spotlight sweep. No external assets.
 * Pauses when off-screen / tab hidden, static frame on reduced motion.
 */
export default function ArenaBackground({
  intensity = 1,
  className = "",
  tint = "#b3122e",
  embers = true,
}: { intensity?: number; className?: string; tint?: string; embers?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext("2d", { alpha: true });
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, small ? 1 : 1.5);
    let w = 0, h = 0, raf = 0, visible = true, t = 0;

    const resize = () => {
      const r = c.getBoundingClientRect();
      w = r.width; h = r.height;
      c.width = Math.max(1, w * dpr); c.height = Math.max(1, h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(c);

    // smoke sprite (pre-rendered radial gradient)
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 256;
    const sg = sprite.getContext("2d")!;
    const g = sg.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(120,110,105,0.20)");
    g.addColorStop(0.5, "rgba(80,72,70,0.08)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    sg.fillStyle = g; sg.fillRect(0, 0, 256, 256);

    const nSmoke = Math.round((small ? 10 : 22) * intensity);
    const nEmber = embers ? Math.round((small ? 26 : 70) * intensity) : 0;
    const smoke = Array.from({ length: nSmoke }, () => ({
      x: Math.random(), y: 0.4 + Math.random() * 0.7, s: 0.6 + Math.random() * 1.6,
      vx: (Math.random() - 0.5) * 0.00012, vy: -0.00004 - Math.random() * 0.00008, r: Math.random() * 6,
    }));
    const emb = Array.from({ length: nEmber }, () => spawn(true));
    function spawn(initial = false) {
      return {
        x: Math.random(), y: initial ? Math.random() : 1.05, vy: 0.0006 + Math.random() * 0.0014,
        vx: (Math.random() - 0.5) * 0.0004, life: Math.random(), sz: 0.6 + Math.random() * 1.8, wob: Math.random() * 6,
      };
    }

    const draw = (dt: number) => {
      t += dt;
      ctx.clearRect(0, 0, w, h);
      // spotlight sweep
      const sx = w * (0.5 + Math.sin(t * 0.00015) * 0.3);
      const spot = ctx.createRadialGradient(sx, -h * 0.1, 0, sx, -h * 0.1, h * 1.1);
      spot.addColorStop(0, "rgba(235,228,216,0.07)");
      spot.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = spot; ctx.fillRect(0, 0, w, h);
      // floor glow
      const fg = ctx.createRadialGradient(w / 2, h * 1.05, 0, w / 2, h * 1.05, w * 0.6);
      fg.addColorStop(0, hexA(tint, 0.22)); fg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = fg; ctx.fillRect(0, 0, w, h);
      // smoke
      for (const p of smoke) {
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.y < -0.3) { p.y = 1.2; p.x = Math.random(); }
        if (p.x < -0.3) p.x = 1.2; if (p.x > 1.3) p.x = -0.2;
        const size = 260 * p.s * (w / 1200 + 0.5);
        ctx.globalAlpha = 0.9;
        ctx.drawImage(sprite, p.x * w - size / 2, p.y * h - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
      // embers
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < emb.length; i++) {
        const e = emb[i];
        e.y -= e.vy * dt * 0.06; e.x += (e.vx + Math.sin(t * 0.002 + e.wob) * 0.0002) * dt * 0.06;
        e.life += dt * 0.00012;
        if (e.y < -0.05 || e.life > 1.4) emb[i] = spawn();
        const a = Math.max(0, Math.sin(Math.min(1, e.life) * Math.PI)) * 0.9;
        ctx.fillStyle = `rgba(${240},${110 + Math.round(e.sz * 30)},${40},${a})`;
        ctx.beginPath(); ctx.arc(e.x * w, e.y * h, e.sz, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
    };

    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(50, now - last); last = now;
      if (visible) draw(dt);
      raf = requestAnimationFrame(loop);
    };
    if (reduce) draw(16);
    else raf = requestAnimationFrame(loop);

    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting && !document.hidden; });
    io.observe(c);
    const vis = () => { visible = !document.hidden; };
    document.addEventListener("visibilitychange", vis);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", vis); };
  }, [intensity, tint, embers]);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}

function hexA(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
