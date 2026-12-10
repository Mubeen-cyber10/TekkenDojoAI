"use client";
import { useEffect, useMemo, useState } from "react";
import Particles, { ParticlesProvider } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";
import type { Engine, ISourceOptions } from "@tsparticles/engine";
import { afterIdle } from "@/lib/idle";

// must be a stable reference across the app
const init = async (engine: Engine) => { await loadSlim(engine); };

/** Foreground sparks (tsparticles, MIT). Disabled with reduced motion. */
export default function Sparks({ id = "sparks", density = 40 }: { id?: string; density?: number }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return afterIdle(() => setReady(true), 3000);
  }, []);
  const options = useMemo<ISourceOptions>(() => ({
    fullScreen: { enable: false },
    background: { color: { value: "transparent" } },
    fpsLimit: 60,
    detectRetina: true,
    particles: {
      number: { value: density, density: { enable: true } },
      color: { value: ["#f07a2a", "#ffb35c", "#e23a52"] },
      shape: { type: "circle" },
      opacity: { value: { min: 0.2, max: 0.9 }, animation: { enable: true, speed: 1.2, sync: false } },
      size: { value: { min: 0.6, max: 2.2 } },
      move: { enable: true, direction: "top", speed: { min: 0.6, max: 2.4 }, straight: false, random: true, outModes: { default: "out" } },
      wobble: { enable: true, distance: 6, speed: 6 },
      life: { duration: { sync: false, value: { min: 2, max: 5 } }, count: 0 },
    },
  }), [density]);
  if (!ready) return null;
  return <ParticlesProvider init={init}><Particles id={id} options={options} className="pointer-events-none absolute inset-0" /></ParticlesProvider>;
}
