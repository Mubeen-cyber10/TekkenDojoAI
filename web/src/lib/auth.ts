"use client";
/**
 * Frontend-only DEMO auth.
 * Stores ONLY a "demo logged in" flag + display name in sessionStorage.
 * Passwords are never stored, logged or sent anywhere.
 */
import { useEffect, useState, useSyncExternalStore } from "react";

export type Role = "player" | "admin";
export interface DemoSession { name: string; role: Role; since: number }

const KEY = "tdai_demo_session";
const listeners = new Set<() => void>();

function read(): DemoSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as DemoSession;
    if (typeof s?.name !== "string" || (s.role !== "player" && s.role !== "admin")) return null;
    return s;
  } catch {
    return null;
  }
}

let cache: DemoSession | null | undefined;
let cacheRaw: string | null = null;
function snapshot(): DemoSession | null {
  if (typeof window === "undefined") return null;
  const raw = window.sessionStorage.getItem(KEY);
  if (cache === undefined || raw !== cacheRaw) { cacheRaw = raw; cache = read(); }
  return cache ?? null;
}

export function signInDemo(name: string, role: Role = "player") {
  const clean = name.replace(/[^\w .@-]/g, "").slice(0, 40) || "Fighter";
  window.sessionStorage.setItem(KEY, JSON.stringify({ name: clean, role, since: Date.now() }));
  listeners.forEach((l) => l());
}
export function signOutDemo() {
  window.sessionStorage.removeItem(KEY);
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) cb(); };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(cb); window.removeEventListener("storage", onStorage); };
}

/** session, plus `ready` = false during SSR / first paint */
export function useSession() {
  const session = useSyncExternalStore(subscribe, snapshot, () => null);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return { session, ready };
}

/** Demo rule for showing the "wrong details" path. */
export function isDemoWrongLogin(email: string, password: string) {
  const e = email.trim().toLowerCase();
  return e.startsWith("wrong") || e.startsWith("fail") || password === "wrong1234!";
}

/** Only allow same-site relative redirects (prevents open redirect). */
export function safeNext(next: string | null | undefined, fallback = "/chat") {
  if (!next) return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return fallback;
  return next;
}
