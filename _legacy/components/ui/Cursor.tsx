"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { useMedia } from "@/hooks/useEnv";

/**
 * Decorative cursor follower (the native cursor stays visible).
 * A gradient ball lags behind the pointer and swells over interactive
 * elements; anything with `data-cursor="Label"` gets a big labelled bubble.
 */
export function Cursor() {
  const ball = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const enabled = useMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");

  useEffect(() => {
    if (!enabled || !ball.current || !tag.current) return;
    const els = [ball.current, tag.current];
    gsap.set(tag.current, { xPercent: -50, yPercent: -50 });
    const xTo = gsap.quickTo(els, "x", { duration: 0.45, ease: "power3.out" });
    const yTo = gsap.quickTo(els, "y", { duration: 0.45, ease: "power3.out" });
    let shown = false;

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!shown) {
        gsap.set(els, { x: e.clientX, y: e.clientY });
        gsap.to(ball.current, { autoAlpha: 1, duration: 0.3 });
        shown = true;
      }
      xTo(e.clientX);
      yTo(e.clientY);
    };
    const over = (e: PointerEvent) => {
      const t = (e.target as Element | null)?.closest<HTMLElement>("[data-cursor], a, button, input, label");
      const text = t?.dataset.cursor ?? "";
      setLabel(text);
      gsap.to(ball.current, { scale: text ? 5.4 : t ? 2.4 : 1, opacity: 1, duration: 0.5, ease: "power3.out" });
      gsap.to(tag.current, { autoAlpha: text ? 1 : 0, scale: text ? 1 : 0.5, duration: 0.4, ease: "power3.out" });
    };
    const leave = () => {
      gsap.to(els, { autoAlpha: 0, duration: 0.3 });
      shown = false;
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerover", over);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={ball}
        aria-hidden="true"
        className="pointer-events-none invisible fixed top-0 left-0 z-[96] -mt-2.5 -ml-2.5 h-5 w-5 rounded-full bg-white opacity-0 mix-blend-difference"
      />
      <div
        ref={tag}
        aria-hidden="true"
        className="pointer-events-none invisible fixed top-0 left-0 z-[97] font-grotesk text-[11px] font-semibold tracking-[0.18em] whitespace-nowrap text-white uppercase opacity-0 mix-blend-difference"
      >
        {label}
      </div>
    </>
  );
}
