// Opens a page at the section its URL names (/methods#ranking). The app draws its pages after the browser has read
// the URL, so the browser cannot do this reliably by itself. Returns a cleanup function for useEffect.
export function openAtSection(): (() => void) | undefined {
  const id = window.location.hash.slice(1);
  if (!id) return undefined;
  const events = ["wheel", "touchstart", "keydown"] as const;
  let moved = false;
  const stop = () => { moved = true; };
  for (const name of events) window.addEventListener(name, stop, { once: true, passive: true });
  // At once (smooth scrolling over a long page gets cut short), then again when fonts have settled the layout.
  const jump = () => { if (!moved) document.getElementById(id)?.scrollIntoView({ behavior: "instant" }); };
  jump();
  void document.fonts?.ready.then(jump);
  return () => { moved = true; for (const name of events) window.removeEventListener(name, stop); };
}
