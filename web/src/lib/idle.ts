/** Run `fn` after the page has loaded and the main thread is idle (keeps heavy
 * 3D / particle setup out of the initial load window). Returns a cancel fn. */
export function afterIdle(fn: () => void, timeout = 2000): () => void {
  let cancelled = false;
  let idleId: number | undefined;
  let tId: ReturnType<typeof setTimeout> | undefined;
  const ric = (cb: () => void) =>
    "requestIdleCallback" in window ? window.requestIdleCallback(cb, { timeout }) : (setTimeout(cb, 600) as unknown as number);
  const go = () => { tId = setTimeout(() => { idleId = ric(() => { if (!cancelled) fn(); }); }, 400); };
  if (document.readyState === "complete") go();
  else window.addEventListener("load", go, { once: true });
  return () => {
    cancelled = true;
    window.removeEventListener("load", go);
    if (tId) clearTimeout(tId);
    if (idleId !== undefined && "cancelIdleCallback" in window) window.cancelIdleCallback(idleId);
  };
}
