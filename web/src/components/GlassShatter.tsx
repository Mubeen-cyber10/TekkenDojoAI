"use client";
import { useEffect, useRef } from "react";

/**
 * Full-screen glass shatter: crack lines spread from the impact point, then the
 * "screen" breaks into shards that fall away. Pure canvas 2D, original code.
 */
export default function GlassShatter({ active, origin, onDone }: { active: boolean; origin?: { x: number; y: number }; onDone?: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) return;
    const c = ref.current!;
    const ctx = c.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = window.innerWidth, H = window.innerHeight;
    c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const ox = origin?.x ?? W / 2, oy = origin?.y ?? H / 2;
    const R = Math.hypot(Math.max(ox, W - ox), Math.max(oy, H - oy)) + 40;

    // radial spokes with jitter + concentric rings => shard polygons
    const spokes = 16;
    const angles = Array.from({ length: spokes }, (_, i) => (i / spokes) * Math.PI * 2 + (Math.random() - 0.5) * 0.25);
    const rings = [0, 40, 110, 210, 360, 560, R];
    const pt = (ri: number, ai: number) => {
      const r = rings[ri] * (ri === 0 ? 0 : 0.85 + Math.random() * 0.3);
      const a = angles[ai % spokes];
      return { x: ox + Math.cos(a) * r, y: oy + Math.sin(a) * r };
    };
    const grid = rings.map((_, ri) => angles.map((_, ai) => pt(ri, ai)));
    type Shard = { pts: { x: number; y: number }[]; cx: number; cy: number; vx: number; vy: number; rot: number; vr: number; delay: number };
    const shards: Shard[] = [];
    for (let ri = 0; ri < rings.length - 1; ri++) {
      for (let ai = 0; ai < spokes; ai++) {
        const p = [grid[ri][ai], grid[ri][(ai + 1) % spokes], grid[ri + 1][(ai + 1) % spokes], grid[ri + 1][ai]];
        const cx = p.reduce((s, q) => s + q.x, 0) / 4, cy = p.reduce((s, q) => s + q.y, 0) / 4;
        const dx = cx - ox, dy = cy - oy, d = Math.hypot(dx, dy) || 1;
        shards.push({ pts: p.map((q) => ({ x: q.x - cx, y: q.y - cy })), cx, cy, vx: (dx / d) * (1.5 + Math.random() * 3), vy: (dy / d) * 2 - 2 - Math.random() * 2, rot: 0, vr: (Math.random() - 0.5) * 0.12, delay: ri * 40 + Math.random() * 60 });
      }
    }

    let start = performance.now(), raf = 0;
    const crackDur = 380, fallDur = 1300;
    const draw = (now: number) => {
      const t = now - start;
      ctx.clearRect(0, 0, W, H);
      if (t < crackDur) {
        // flash + spreading cracks over a dim veil
        ctx.fillStyle = `rgba(255,240,225,${Math.max(0, 0.35 - t / 600)})`; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "rgba(10,8,8,0.25)"; ctx.fillRect(0, 0, W, H);
        const k = t / crackDur;
        ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 1.4;
        for (let ai = 0; ai < spokes; ai++) {
          ctx.beginPath(); ctx.moveTo(ox, oy);
          for (let ri = 1; ri < rings.length; ri++) {
            const q = grid[ri][ai]; const lim = R * k;
            if (Math.hypot(q.x - ox, q.y - oy) > lim) break;
            ctx.lineTo(q.x, q.y);
          }
          ctx.stroke();
        }
        for (let ri = 1; ri < rings.length - 1; ri++) {
          if (rings[ri] > R * k) break;
          ctx.beginPath();
          for (let ai = 0; ai <= spokes; ai++) { const q = grid[ri][ai % spokes]; if (ai) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y); }
          ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.stroke();
        }
      } else {
        const ft = t - crackDur;
        for (const s of shards) {
          const st = Math.max(0, ft - s.delay);
          const g = st / 16;
          const x = s.cx + s.vx * g * 2, y = s.cy + s.vy * g + 0.5 * 0.9 * g * g;
          s.rot += s.vr;
          ctx.save(); ctx.translate(x, y); ctx.rotate(st > 0 ? s.rot : 0);
          ctx.beginPath(); s.pts.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.closePath();
          const alpha = Math.max(0, 1 - st / fallDur);
          ctx.fillStyle = `rgba(22,16,16,${0.78 * alpha})`; ctx.fill();
          ctx.strokeStyle = `rgba(255,235,220,${0.7 * alpha})`; ctx.lineWidth = 1; ctx.stroke();
          ctx.fillStyle = `rgba(179,18,46,${0.12 * alpha})`; ctx.fill();
          ctx.restore();
        }
        if (ft > fallDur + 300) { ctx.clearRect(0, 0, W, H); onDone?.(); return; }
      }
      raf = requestAnimationFrame(draw);
    };
    start = performance.now();
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [active]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!active) return null;
  return <canvas ref={ref} aria-hidden="true" data-testid="glass-shatter" className="pointer-events-none fixed inset-0 z-[150] h-screen w-screen" />;
}
