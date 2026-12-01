import type { Colour } from "@/data/catalog";

/** One look on the ramp — plain, serialisable data from the server page. */
export type RampLook = {
  slug: string;
  name: string;
  href: string;
  /** Already formatted, e.g. "₹3,290". */
  price: string;
  category: string;
  colours: Colour[];
  /** Texture URL (optimised product photo); undefined → branded placeholder. */
  image?: string;
  /** Back-view texture URL; when present the look twirls at the front. */
  back?: string;
  /** Optional glTF model; replaces the photo panel when present. */
  model?: string;
};

/**
 * Shared, mutable scroll state. `target` is written by the scroll handler,
 * `focus` is eased towards it every frame by the scene.
 * focus = -1 → runway empty; 0 → look 0 posing at the front; 1.5 → look 1
 * leaving while look 2 walks in; etc.
 */
export type RampState = {
  target: number;
  focus: number;
  /** Linear (un-held) scroll position in looks — drives the twirl while posing. */
  raw: number;
  rawFocus: number;
};

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
};

/**
 * Map page scroll progress (0–1) to a ramp focus. Each look gets one
 * equal slice of scroll; the middle of the slice walks, the edges hold,
 * so every look pauses at the front of the ramp.
 */
export const rawAt = (progress: number, count: number) => Math.min(Math.max(progress, 0), 1) * count - 1;

export function focusAt(progress: number, count: number) {
  const raw = rawAt(progress, count);
  const step = Math.floor(raw);
  return Math.min(step + smoothstep(0.22, 0.78, raw - step), count - 1);
}

/** Scroll progress at which look `i` is posing (inverse of focusAt). */
export const progressFor = (i: number, count: number) => (i + 1) / count;
