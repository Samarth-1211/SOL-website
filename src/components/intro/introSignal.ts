/**
 * Tiny handshake between the opening intro and anything that should wait
 * for it (the hero's entrance). If the intro is skipped — returning visit,
 * reduced motion, not the home page — waiters run straight away.
 */
let done = false;
const waiting = new Set<() => void>();

function introPending() {
  if (done || typeof document === "undefined") return false;
  return document.documentElement.classList.contains("intro-on");
}

/** Run `cb` once the intro curtain starts lifting (or now, if there's no intro). Returns an unsubscribe. */
export function whenIntroDone(cb: () => void) {
  if (!introPending()) {
    cb();
    return () => {};
  }
  waiting.add(cb);
  return () => waiting.delete(cb);
}

export function markIntroDone() {
  if (done) return;
  done = true;
  waiting.forEach((cb) => cb());
  waiting.clear();
}
