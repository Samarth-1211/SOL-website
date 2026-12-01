"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";
import { REDUCED_MQ } from "@/lib/media";

/** True while the element is within `margin` of the viewport. */
export function useInView<T extends Element>(ref: RefObject<T | null>, margin = "200px") {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return inView;
}

/** Live media-query match. Always `false` during SSR / hydration. */
export function useMedia(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Live `prefers-reduced-motion`. */
export const useReducedMotion = () => useMedia(REDUCED_MQ);

let webglSupport: boolean | undefined;
const detectWebGL = () => {
  if (webglSupport === undefined) {
    try {
      const c = document.createElement("canvas");
      webglSupport = !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      webglSupport = false;
    }
  }
  return webglSupport;
};
const noSubscribe = () => () => {};

/** WebGL support — `false` on the server so SSR markup stays identical. */
export const useWebGL = () => useSyncExternalStore(noSubscribe, detectWebGL, () => false);
