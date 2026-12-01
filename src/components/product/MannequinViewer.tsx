"use client";

import Image from "next/image";
import clsx from "clsx";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { gsap } from "gsap";
import { SmartImage } from "@/components/ui/SmartImage";
import { TurnIcon, ZoomInIcon, ZoomOutIcon } from "@/components/icons/UiIcons";

const SIZES = "(min-width: 1024px) 45vw, 100vw";
const TEASE_KEY = "sol.mannequin.tease";

/**
 * The product page's "living mannequin".
 *
 *  - Breathes: a slow rise from the feet up, so the figure never looks frozen.
 *  - Notices you: the image drifts gently against the pointer.
 *  - Turns: drag sideways (or use Front / Back) and the front orbits away
 *    as the back view turns in under a passing band of light. Releasing past
 *    a third of the way completes the turn; otherwise it settles back.
 *  - Zooms: click / tap to inspect fabric at 2.2×, following the pointer.
 *  - Arrives: wipes up and settles on load, then (once per visit) does a
 *    small half-turn tease so people learn it moves.
 */
export function MannequinViewer({ images, name }: { images: string[]; name: string }) {
  const [front, back] = images;
  const canTurn = Boolean(front && back);

  const stage = useRef<HTMLDivElement>(null);
  const zoomLayer = useRef<HTMLDivElement>(null);
  const arrive = useRef<HTMLDivElement>(null);
  const drift = useRef<HTMLDivElement>(null);
  const frontEl = useRef<HTMLDivElement>(null);
  const backEl = useRef<HTMLDivElement>(null);
  const sweep = useRef<HTMLDivElement>(null);

  // t: 0 = front, 1 = back. dir: +1 → the figure's content moves left.
  const turn = useRef({ t: 0, dir: 1 });
  const drag = useRef<{ x: number; y: number; from: 0 | 1; moved: boolean } | null>(null);
  const [side, setSide] = useState<0 | 1>(0);
  const [zoom, setZoom] = useState(false);
  const [hint, setHint] = useState(true);

  const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /** Paint the current turn state — pure style writes, no React renders. */
  const paint = useCallback(() => {
    const { t, dir } = turn.current;
    const f = frontEl.current;
    const b = backEl.current;
    if (!f || !b) return;
    const mid = Math.sin(Math.PI * t); // 0 at rest, 1 mid-turn
    const ease = t * t * (3 - 2 * t);
    const scale = 1 + mid * 0.05;
    const blur = `blur(${(mid * 5).toFixed(2)}px)`;
    f.style.opacity = String(1 - ease);
    f.style.transform = `translate3d(${-dir * t * 8}%,0,0) scale(${scale})`;
    f.style.filter = blur;
    b.style.opacity = String(ease);
    b.style.transform = `translate3d(${dir * (1 - t) * 8}%,0,0) scale(${scale})`;
    b.style.filter = blur;
    if (sweep.current) {
      sweep.current.style.opacity = String(mid * 0.9);
      sweep.current.style.transform = `translate3d(${dir * (60 - t * 120)}%,0,0)`;
    }
  }, []);

  const turnTo = useCallback(
    (target: 0 | 1, dir?: number) => {
      if (!canTurn) return;
      const state = turn.current;
      // Keep rotating the same way round: front→back moves content left,
      // back→front keeps going (so it enters from the right).
      if (dir !== undefined) state.dir = dir;
      else if (state.t === 0 || state.t === 1) state.dir = target === 1 ? 1 : -1;
      gsap.killTweensOf(state);
      gsap.to(state, {
        t: target,
        duration: reduce() ? 0 : 0.85,
        ease: "power3.inOut",
        onUpdate: paint,
      });
      setSide(target);
      setHint(false);
    },
    [canTurn, paint],
  );

  // Arrival + one-off tease.
  useEffect(() => {
    paint();
    if (reduce()) return;
    const tl = gsap.timeline();
    if (stage.current) {
      tl.fromTo(stage.current, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "power4.inOut" });
    }
    if (arrive.current) {
      tl.fromTo(arrive.current, { scale: 1.12 }, { scale: 1, duration: 1.8, ease: "power3.out" }, 0);
    }
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(TEASE_KEY) === "1";
      window.sessionStorage.setItem(TEASE_KEY, "1");
    } catch {
      /* storage blocked — tease every time, harmless */
    }
    if (canTurn && !seen) {
      const state = turn.current;
      tl.to(state, { t: 0.28, duration: 0.8, ease: "power2.inOut", onUpdate: paint }, "+=0.5").to(state, {
        t: 0,
        duration: 0.9,
        ease: "power2.inOut",
        onUpdate: paint,
      });
    }
    return () => {
      tl.kill();
    };
  }, [canTurn, paint]);

  /* ---------------------------- pointer ---------------------------- */
  const local = (e: PointerEvent) => {
    const r = stage.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, w: r.width };
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { x: e.clientX, y: e.clientY, from: side, moved: false };
    gsap.killTweensOf(turn.current);
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const { x, y, w } = local(e);

    if (zoom && zoomLayer.current) {
      zoomLayer.current.style.transformOrigin = `${x * 100}% ${y * 100}%`;
      return;
    }

    // Idle drift against the pointer (mouse only).
    if (e.pointerType === "mouse" && !drag.current && drift.current) {
      drift.current.style.transform = `translate3d(${(0.5 - x) * 2.4}%, ${(0.5 - y) * 1.6}%, 0)`;
    }

    const d = drag.current;
    if (!d || !canTurn) return;
    const dx = e.clientX - d.x;
    if (!d.moved) {
      if (Math.abs(dx) < 6) return;
      if (Math.abs(e.clientY - d.y) > Math.abs(dx)) {
        drag.current = null; // vertical gesture — let the page scroll
        return;
      }
      d.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      setHint(false);
      const left = dx < 0;
      turn.current.dir = d.from === 0 ? (left ? 1 : -1) : left ? -1 : 1;
    }
    const progress = Math.min(Math.abs(dx) / (w * 0.6), 1);
    turn.current.t = d.from === 0 ? progress : 1 - progress;
    paint();
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (!d.moved) {
      // A tap / click: toggle zoom at that point.
      const { x, y } = local(e);
      if (zoomLayer.current) zoomLayer.current.style.transformOrigin = `${x * 100}% ${y * 100}%`;
      setZoom((z) => !z);
      return;
    }
    const progress = Math.abs(turn.current.t - d.from);
    turnTo(progress > 0.33 ? ((1 - d.from) as 0 | 1) : d.from, turn.current.dir);
  };

  const onPointerLeave = () => {
    if (drift.current) drift.current.style.transform = "";
  };

  /* ------------------------------ view ----------------------------- */
  return (
    <div className="md:sticky md:top-[88px] md:flex md:items-start md:justify-center md:gap-4">
      {/* Desktop: front / back thumbnails beside the stage */}
      {front && back && (
        <ul className="hidden shrink-0 flex-col gap-2 md:flex" aria-label="Views">
          {[front, back].map((src, i) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => side !== i && turnTo(i as 0 | 1)}
                aria-label={i ? "Back view" : "Front view"}
                aria-current={side === i ? "true" : undefined}
                className={clsx(
                  "relative block aspect-[4/5] w-[68px] overflow-hidden bg-placeholder transition-opacity duration-300",
                  side === i ? "opacity-100 ring-1 ring-ink ring-offset-2" : "opacity-55 hover:opacity-100",
                )}
              >
                <Image src={src} alt="" fill sizes="68px" className="object-cover" />
              </button>
              <p className={clsx("eyebrow mt-1.5 text-center text-[9px]", side === i ? "text-ink" : "text-muted")}>
                {i ? "Back" : "Front"}
              </p>
            </li>
          ))}
        </ul>
      )}
      <div
        ref={stage}
        role="group"
        aria-roledescription="product viewer"
        aria-label={`${name} — ${side ? "back" : "front"} view`}
        className={clsx(
          "relative mx-auto aspect-[4/5] w-full touch-pan-y overflow-hidden bg-placeholder select-none md:max-w-[min(100%,calc((100svh-190px)*0.8))]",
          zoom ? "cursor-zoom-out touch-none" : canTurn ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in",
        )}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (drag.current = null)}
        onPointerLeave={onPointerLeave}
      >
        <div
          ref={zoomLayer}
          className="absolute inset-0 transition-transform duration-500 ease-[var(--ease-out-soft)]"
          style={{ transform: zoom ? "scale(2.2)" : undefined }}
        >
          <div ref={arrive} className="absolute inset-0">
          <div ref={drift} className="absolute -inset-[3%] transition-transform duration-[1200ms] ease-[var(--ease-out-soft)]">
            <div className={clsx("absolute inset-0", !zoom && "m-breathe")}>
              <div ref={frontEl} className="absolute inset-0 will-change-transform">
                <SmartImage src={front} alt={`${name} — front view`} label={name} sizes={SIZES} preload />
              </div>
              {back && (
                <div ref={backEl} className="absolute inset-0 opacity-0 will-change-transform" aria-hidden={side === 0}>
                  <Image src={back} alt={`${name} — back view`} fill sizes={SIZES} className="object-cover" draggable={false} />
                </div>
              )}
            </div>
          </div>
          </div>
        </div>

        <div
          ref={sweep}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0"
          style={{ background: "linear-gradient(100deg, transparent 30%, rgb(255 255 255 / 0.35) 50%, transparent 70%)" }}
        />

        {/* Zoom toggle (also reachable by keyboard) */}
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
          onClick={() => setZoom((z) => !z)}
          aria-pressed={zoom}
          aria-label={zoom ? "Zoom out" : "Zoom in"}
          className="absolute top-3 right-3 inline-flex size-10 items-center justify-center rounded-full bg-white/85 backdrop-blur-sm transition-colors hover:bg-white"
        >
          {zoom ? <ZoomOutIcon className="size-5" /> : <ZoomInIcon className="size-5" />}
        </button>

        {canTurn && (
          <div
            className={clsx(
              "absolute inset-x-0 bottom-4 flex flex-col items-center gap-2.5 transition-opacity duration-300",
              zoom && "pointer-events-none opacity-0",
            )}
            onPointerDown={(e) => e.stopPropagation()}
            onPointerUp={(e) => e.stopPropagation()}
          >
            <p
              aria-hidden="true"
              className={clsx(
                "eyebrow flex items-center gap-1.5 bg-white/80 px-2.5 py-1 text-[10px] backdrop-blur-sm transition-all duration-500",
                hint ? "opacity-100" : "translate-y-1 opacity-0",
              )}
            >
              <TurnIcon className="size-3.5" /> Drag to turn
            </p>
            {/* Front / Back — sliding segmented control */}
            <div role="radiogroup" aria-label="View" className="relative grid grid-cols-2 rounded-full bg-white/85 p-1 text-[12px] font-medium backdrop-blur-sm">
              <span
                aria-hidden="true"
                className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-ink transition-transform duration-500 ease-[var(--ease-out-soft)]"
                style={{ transform: side ? "translateX(100%)" : undefined }}
              />
              {(["Front", "Back"] as const).map((label, i) => (
                <button
                  key={label}
                  type="button"
                  role="radio"
                  aria-checked={side === i}
                  onClick={() => side !== i && turnTo(i as 0 | 1)}
                  className={clsx(
                    "relative z-10 h-8 w-20 rounded-full transition-colors duration-300",
                    side === i ? "text-white" : "text-ink/70 hover:text-ink",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
