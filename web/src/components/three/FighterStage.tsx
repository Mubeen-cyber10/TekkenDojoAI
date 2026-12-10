"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import FighterIdle from "../FighterIdle";
import { afterIdle } from "@/lib/idle";
import type { FighterAction } from "./Fighter3D";

const Fighter3D = dynamic(() => import("./Fighter3D"), {
  ssr: false,
  loading: () => <div className="flex h-full items-center justify-center"><FighterIdle size={140} /></div>,
});

function canUseWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch { return false; }
}

/** Lazy 3D fighter with graceful 2D fallback (no WebGL, reduced motion, low-end). */
export default function FighterStage(props: { action?: FighterAction; onImpact?: () => void; startAt?: React.MutableRefObject<number>; scrollParallax?: boolean; className?: string; force3D?: boolean }) {
  const [mode, setMode] = useState<"pending" | "3d" | "2d">("pending");
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lowEnd = (navigator.hardwareConcurrency || 8) <= 2;
    const mobile = window.matchMedia("(max-width: 767px)").matches && window.matchMedia("(pointer: coarse)").matches;
    const ok = canUseWebGL() && !reduce && !mobile && (!lowEnd || props.force3D);
    if (!ok) { setMode("2d"); return; }
    setMode("2d"); // show the light 2D fighter first, upgrade to 3D once idle
    return afterIdle(() => setMode("3d"));
  }, [props.force3D]);

  useEffect(() => {
    // 2D fallback still reports punch impact so dependent effects run
    if (mode === "2d" && props.action === "punch") {
      const id = setTimeout(() => props.onImpact?.(), 450);
      return () => clearTimeout(id);
    }
  }, [mode, props.action]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={`relative h-full w-full ${props.className ?? ""}`} data-fighter-mode={mode}>
      {mode === "3d" ? (
        <Fighter3D action={props.action} onImpact={props.onImpact} startAt={props.startAt} scrollParallax={props.scrollParallax} />
      ) : (
        <div className="flex h-full items-end justify-center pb-4">
          <FighterIdle size={170} pose={props.action === "punch" ? "punch" : "idle"} />
        </div>
      )}
    </div>
  );
}
