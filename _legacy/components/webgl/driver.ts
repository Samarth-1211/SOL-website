import type { RefObject } from "react";

/**
 * A tiny mutable object shared between DOM (GSAP / pointer listeners) and a
 * WebGL scene. Held in a ref: the DOM writes in event handlers, `useFrame`
 * reads — no React re-renders.
 */
export type SceneDriver = {
  /** Scroll progress through the owning section (0…1, or 0…n for chapters). */
  progress: number;
  /** Pointer, normalised to −1…1 within the owning section. */
  px: number;
  py: number;
};

export type DriverRef = RefObject<SceneDriver>;

export const createDriver = (): SceneDriver => ({ progress: 0, px: 0, py: 0 });
