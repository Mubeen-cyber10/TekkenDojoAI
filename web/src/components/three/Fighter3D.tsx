"use client";
/**
 * Original procedural 3D fighter built from primitives (no external model).
 * Actions: "showcase" (idle → punch → kick loop), "idle", "punch" (camera-facing), "bow".
 */
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";

export type FighterAction = "showcase" | "idle" | "punch" | "bow";

const skin = new THREE.MeshStandardMaterial({ color: "#3b2f2a", roughness: 0.55, metalness: 0.1 });
const cloth = new THREE.MeshStandardMaterial({ color: "#1b1817", roughness: 0.85 });
const pants = new THREE.MeshStandardMaterial({ color: "#26201e", roughness: 0.8 });
const red = new THREE.MeshStandardMaterial({ color: "#a3142c", roughness: 0.45, metalness: 0.15 });
const gold = new THREE.MeshStandardMaterial({ color: "#b8913c", roughness: 0.35, metalness: 0.7 });

type Bones = Record<"root" | "hips" | "torso" | "head" | "lUp" | "lLow" | "rUp" | "rLow" | "lThigh" | "lShin" | "rThigh" | "rShin", THREE.Group | null>;

const lerp = THREE.MathUtils.lerp;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** 0→1→0 pulse across [a,b] */
function pulse(t: number, a: number, peak: number, b: number) {
  if (t <= a || t >= b) return 0;
  return t < peak ? ease((t - a) / (peak - a)) : ease(1 - (t - peak) / (b - peak));
}

function Limb({ len, r, mat, children }: { len: number; r: number; mat: THREE.Material; children?: React.ReactNode }) {
  return (
    <>
      <mesh position={[0, -len / 2, 0]} material={mat} castShadow>
        <capsuleGeometry args={[r, len - r * 2, 6, 12]} />
      </mesh>
      <group position={[0, -len, 0]}>{children}</group>
    </>
  );
}

function Fighter({ action, onImpact, startAt }: { action: FighterAction; onImpact?: () => void; startAt: React.MutableRefObject<number> }) {
  const b = useRef<Bones>({ root: null, hips: null, torso: null, head: null, lUp: null, lLow: null, rUp: null, rLow: null, lThigh: null, lShin: null, rThigh: null, rShin: null });
  const fired = useRef(false);
  const prevAction = useRef<FighterAction | null>(null);
  const set = (k: keyof Bones) => (g: THREE.Group | null) => { b.current[k] = g; };

  useFrame(({ clock }) => {
    const B = b.current;
    if (!B.root || !B.torso) return;
    const t = clock.getElapsedTime();
    if (prevAction.current !== action) { prevAction.current = action; startAt.current = t; }
    const breathe = Math.sin(t * 3.2);
    // base guard pose
    const pose = {
      rootY: -0.02 * Math.abs(breathe), rootZ: 0, rootRotY: -0.45, hipsY: 0,
      torsoX: 0.08, torsoY: 0.35 + breathe * 0.02, headX: -0.05,
      lUpX: -0.9, lUpZ: 0.35, lLowX: -1.9, rUpX: -0.7, rUpZ: -0.4, rLowX: -2.1,
      lThX: -0.35, lShX: 0.45, rThX: 0.3, rShX: 0.3, rThZ: 0,
    };

    if (action === "showcase") {
      const cyc = t % 6; // 0-2 idle, 2-3.2 punch, 3.4-5 kick
      const p = pulse(cyc, 2.0, 2.25, 3.0);
      pose.rUpX = lerp(pose.rUpX, -1.55, p); pose.rUpZ = lerp(pose.rUpZ, -0.05, p); pose.rLowX = lerp(pose.rLowX, -0.1, p);
      pose.torsoY = lerp(pose.torsoY, -0.25, p); pose.rootZ += 0.12 * p;
      const k = pulse(cyc, 3.4, 3.8, 4.8);
      pose.rThX = lerp(pose.rThX, -1.6, k); pose.rShX = lerp(pose.rShX, 0.05, k); pose.rThZ = lerp(0, 0.25, k);
      pose.torsoX = lerp(pose.torsoX, -0.35, k); pose.rootRotY = lerp(pose.rootRotY, -1.2, k); pose.lShX = lerp(pose.lShX, 0.15, k);
    } else if (action === "punch") {
      const dt = clock.getElapsedTime() - startAt.current;
      const wind = pulse(dt, 0, 0.25, 0.45);
      const hit = dt > 0.3 ? Math.min(1, (dt - 0.3) / 0.14) : 0;
      pose.rootRotY = lerp(-0.45, 0, Math.min(1, dt * 4));
      pose.torsoY = lerp(pose.torsoY, 0.7, wind) - 0.7 * hit;
      pose.rUpX = lerp(lerp(pose.rUpX, -0.4, wind), -1.6, hit); pose.rUpZ = lerp(pose.rUpZ, 0.05, hit);
      pose.rLowX = lerp(pose.rLowX, -0.02, hit);
      pose.rootZ = 0.9 * hit; pose.torsoX = 0.08 + 0.2 * hit;
      if (hit >= 1 && !fired.current) { fired.current = true; onImpact?.(); }
    } else if (action === "bow") {
      const dt = clock.getElapsedTime() - startAt.current;
      const k = ease(Math.min(1, dt / 0.7));
      pose.rootRotY = lerp(-0.45, 0, k); pose.torsoX = lerp(0.08, 0.75, k); pose.headX = lerp(-0.05, 0.3, k);
      pose.lUpX = lerp(pose.lUpX, -0.05, k); pose.lLowX = lerp(pose.lLowX, -0.1, k); pose.lUpZ = lerp(pose.lUpZ, 0.1, k);
      pose.rUpX = lerp(pose.rUpX, -0.05, k); pose.rLowX = lerp(pose.rLowX, -0.1, k); pose.rUpZ = lerp(pose.rUpZ, -0.1, k);
      pose.lThX = lerp(pose.lThX, 0, k); pose.lShX = lerp(pose.lShX, 0, k); pose.rThX = lerp(pose.rThX, 0, k); pose.rShX = lerp(pose.rShX, 0, k);
    }
    if (action !== "punch") fired.current = false;

    const s = 0.25; // smoothing
    const L = (g: THREE.Group | null, ax: "x" | "y" | "z", v: number) => { if (g) g.rotation[ax] = lerp(g.rotation[ax], v, s); };
    B.root.position.y = lerp(B.root.position.y, pose.rootY, s);
    B.root.position.z = lerp(B.root.position.z, pose.rootZ, action === "punch" ? 0.5 : s);
    L(B.root, "y", pose.rootRotY);
    L(B.torso, "x", pose.torsoX); L(B.torso, "y", pose.torsoY);
    L(B.head, "x", pose.headX);
    L(B.lUp, "x", pose.lUpX); L(B.lUp, "z", pose.lUpZ); L(B.lLow, "x", pose.lLowX);
    L(B.rUp, "x", pose.rUpX); L(B.rUp, "z", pose.rUpZ); L(B.rLow, "x", pose.rLowX);
    L(B.lThigh, "x", pose.lThX); L(B.lShin, "x", pose.lShX);
    L(B.rThigh, "x", pose.rThX); L(B.rThigh, "z", pose.rThZ); L(B.rShin, "x", pose.rShX);
  });

  return (
    <group ref={set("root")}>
      <group ref={set("hips")} position={[0, 1.0, 0]}>
        <mesh material={red} position={[0, 0.02, 0]}><cylinderGeometry args={[0.2, 0.21, 0.08, 16]} /></mesh>
        {/* legs */}
        <group ref={set("lThigh")} position={[-0.11, -0.02, 0]}>
          <Limb len={0.48} r={0.085} mat={pants}>
            <group ref={set("lShin")}>
              <Limb len={0.46} r={0.07} mat={pants}>
                <mesh material={cloth} position={[0, 0.02, 0.06]}><boxGeometry args={[0.11, 0.07, 0.24]} /></mesh>
              </Limb>
            </group>
          </Limb>
        </group>
        <group ref={set("rThigh")} position={[0.11, -0.02, 0]}>
          <Limb len={0.48} r={0.085} mat={pants}>
            <group ref={set("rShin")}>
              <Limb len={0.46} r={0.07} mat={pants}>
                <mesh material={cloth} position={[0, 0.02, 0.06]}><boxGeometry args={[0.11, 0.07, 0.24]} /></mesh>
              </Limb>
            </group>
          </Limb>
        </group>
        {/* torso */}
        <group ref={set("torso")} position={[0, 0.05, 0]}>
          <mesh material={skin} position={[0, 0.28, 0]} castShadow><capsuleGeometry args={[0.17, 0.3, 6, 14]} /></mesh>
          <mesh material={cloth} position={[0, 0.44, -0.01]} scale={[1.35, 0.55, 0.9]}><sphereGeometry args={[0.2, 16, 12]} /></mesh>
          <group ref={set("head")} position={[0, 0.66, 0]}>
            <mesh material={skin} position={[0, 0.1, 0]} castShadow><sphereGeometry args={[0.115, 20, 16]} /></mesh>
            <mesh material={red} position={[0, 0.15, 0]} rotation={[0.1, 0, 0]}><torusGeometry args={[0.112, 0.016, 8, 24]} /></mesh>
            <mesh material={cloth} position={[0, 0.2, -0.02]}><sphereGeometry args={[0.1, 12, 8, 0, Math.PI * 2, 0, 1.4]} /></mesh>
          </group>
          {/* arms */}
          <group ref={set("lUp")} position={[-0.27, 0.5, 0]}>
            <Limb len={0.3} r={0.062} mat={skin}>
              <group ref={set("lLow")}>
                <Limb len={0.27} r={0.052} mat={skin}>
                  <mesh material={red} castShadow><sphereGeometry args={[0.075, 14, 12]} /></mesh>
                  <mesh material={gold} position={[0, 0.06, 0]}><torusGeometry args={[0.055, 0.012, 6, 16]} /></mesh>
                </Limb>
              </group>
            </Limb>
          </group>
          <group ref={set("rUp")} position={[0.27, 0.5, 0]}>
            <Limb len={0.3} r={0.062} mat={skin}>
              <group ref={set("rLow")}>
                <Limb len={0.27} r={0.052} mat={skin}>
                  <mesh material={red} castShadow><sphereGeometry args={[0.075, 14, 12]} /></mesh>
                  <mesh material={gold} position={[0, 0.06, 0]}><torusGeometry args={[0.055, 0.012, 6, 16]} /></mesh>
                </Limb>
              </group>
            </Limb>
          </group>
        </group>
      </group>
    </group>
  );
}

function CameraRig({ scrollParallax }: { scrollParallax: boolean }) {
  useFrame(({ camera, pointer }) => {
    const sy = scrollParallax && typeof window !== "undefined" ? Math.min(1, window.scrollY / 700) : 0;
    camera.position.x = lerp(camera.position.x, pointer.x * 0.35, 0.05);
    camera.position.y = lerp(camera.position.y, 1.25 + pointer.y * 0.12 + sy * 0.5, 0.05);
    camera.position.z = lerp(camera.position.z, 3.3 + sy * 1.2, 0.05);
    camera.lookAt(0, 1.0, 0);
  });
  return null;
}

export default function Fighter3D({
  action = "showcase", onImpact, startAt, scrollParallax = false,
}: { action?: FighterAction; onImpact?: () => void; startAt?: React.MutableRefObject<number>; scrollParallax?: boolean }) {
  const localStart = useRef(0);
  const sa = startAt ?? localStart;
  const dpr = useMemo<[number, number]>(() => [1, typeof window !== "undefined" && window.innerWidth < 768 ? 1.25 : 1.75], []);
  return (
    <Canvas dpr={dpr} camera={{ position: [0, 1.25, 3.3], fov: 38 }} gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl, clock }) => { gl.setClearColor(0x000000, 0); sa.current = clock.getElapsedTime(); }}>
      <ambientLight intensity={0.25} />
      <spotLight position={[2.5, 5, 3]} angle={0.45} penumbra={0.7} intensity={60} color="#ffd9b0" />
      <pointLight position={[-2.2, 1.6, -1.6]} intensity={14} color="#e2203f" />
      <pointLight position={[2, 0.6, -2]} intensity={8} color="#f07a2a" />
      <Fighter action={action} onImpact={onImpact} startAt={sa} />
      <ContactShadows position={[0, 0.001, 0]} opacity={0.75} scale={4} blur={2.4} far={2} resolution={256} frames={Infinity} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[2.2, 48]} />
        <meshStandardMaterial color="#141110" roughness={0.95} transparent opacity={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
        <ringGeometry args={[1.35, 1.38, 64]} />
        <meshBasicMaterial color="#b3122e" transparent opacity={0.55} />
      </mesh>
      <CameraRig scrollParallax={scrollParallax} />
    </Canvas>
  );
}
