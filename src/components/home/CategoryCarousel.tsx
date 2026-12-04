"use client";

import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { SolMark } from "@/components/brand/SolMark";
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon } from "@/components/icons/UiIcons";
import type { categoryCopy } from "@/data/home";
import type { CategoryEntry } from "./CategoryGrid";

/** Auto-rotation speed, degrees per second. */
const SPEED = 5.5;
/** How long the ring holds still after someone interacts with it (ms). */
const IDLE = 3500;

const pad = (n: number) => String(n).padStart(2, "0");
const styles = (n: number) => `${n} ${n === 1 ? "style" : "styles"}`;
/** Wrap an angle into -180…180. */
const wrap = (deg: number) => ((((deg + 180) % 360) + 360) % 360) - 180;

/**
 * Ring radius as a multiple of card width — tuned for 9 cards, then scaled so
 * neighbouring cards keep the same gap however many categories there are.
 */
const BASE_RADIUS = 2.3;
const radiusFor = (step: number) =>
  (BASE_RADIUS * Math.sin((40 * ARC * Math.PI) / 180)) / Math.sin((Math.min(step, 40) * ARC * Math.PI) / 180);
/** Squeezes the ring so the front half spans ±54° on screen — five cards in view. */
const ARC = 0.6;
/** Flattens the ring's depth so side cards don't shrink away too fast. */
const DEPTH = 0.7;
/** How far a card turns relative to its place on the ring (1 = faces straight out). */
const TURN = 0.5;

/**
 * Per-card placement for a given ring angle. Cards sit on an oval ring and
 * turn with it; the back half fades away, side cards fall into soft shade.
 */
function cardLook(i: number, step: number, angle: number) {
  const rel = wrap(i * step + angle);
  const phi = (rel * ARC * Math.PI) / 180;
  const abs = Math.abs(rel);
  const RADIUS = radiusFor(step);
  const x = (Math.sin(phi) * RADIUS).toFixed(4);
  const z = ((Math.cos(phi) - 1) * RADIUS * DEPTH).toFixed(4);
  return {
    transform: `translate3d(calc(var(--cw) * ${x}), 0, calc(var(--cw) * ${z})) rotateY(${(rel * TURN).toFixed(2)}deg)`,
    opacity: abs <= 90 ? 1 : Math.max(0, (130 - abs) / 40),
    shade: Math.min(abs / 90, 1) * 0.38,
    live: abs < 100,
  };
}

/**
 * "Shop by category" as a full-screen 3D ring of cards. It drifts round on
 * its own, and can be dragged / flicked, stepped with the arrows or arrow
 * keys, or jumped to by name. Clicking any card opens its category (a drag
 * never counts as a click). Auto-rotation pauses on
 * hover, when off-screen, with reduced motion, or via the pause button.
 */
export function CategoryCarousel({ entries, copy }: { entries: CategoryEntry[]; copy: typeof categoryCopy }) {
  const n = entries.length;
  const step = 360 / n;

  const section = useRef<HTMLElement>(null);
  const cards = useRef<(HTMLAnchorElement | null)[]>([]);
  const s = useRef({
    angle: 0,
    vel: 0,
    target: null as number | null,
    idleUntil: 0,
    hover: false,
    down: false,
    dragging: false,
    moved: false,
    axis: null as null | "x" | "y",
    x0: 0,
    y0: 0,
    lastX: 0,
    lastT: 0,
  });
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const [playing, setPlaying] = useState(true);
  const playingRef = useRef(true);
  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  /** Write the ring + card styles for the current angle (no React render). */
  const paint = useCallback(() => {
    const { angle } = s.current;
    cards.current.forEach((el, i) => {
      if (!el) return;
      const look = cardLook(i, step, angle);
      el.style.transform = look.transform;
      el.style.opacity = look.opacity.toFixed(3);
      el.style.setProperty("--shade", look.shade.toFixed(3));
      el.style.pointerEvents = look.live ? "" : "none";
    });
    const idx = (((Math.round(-angle / step) % n) + n) % n) as number;
    if (idx !== activeRef.current) {
      activeRef.current = idx;
      setActive(idx);
    }
  }, [n, step]);

  const goTo = useCallback(
    (i: number) => {
      const st = s.current;
      st.vel = 0;
      st.target = st.angle + wrap(-i * step - st.angle);
      st.idleUntil = performance.now() + IDLE;
    },
    [step],
  );
  const shift = (dir: 1 | -1) => goTo((((activeRef.current + dir) % n) + n) % n);

  // Animation loop — only while the section is on screen.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      const dt = last ? Math.min(now - last, 50) / 1000 : 0;
      last = now;
      const st = s.current;
      if (!st.dragging) {
        if (st.target !== null) {
          const d = st.target - st.angle;
          st.angle += d * Math.min(1, dt * 6);
          if (Math.abs(d) < 0.03) {
            st.angle = st.target;
            st.target = null;
          }
        } else if (Math.abs(st.vel) > 0.01) {
          // Flick inertia, then settle on the nearest card.
          st.angle += st.vel * dt;
          st.vel *= Math.pow(0.03, dt);
          if (Math.abs(st.vel) < 12) {
            st.vel = 0;
            st.target = Math.round(st.angle / step) * step;
          }
        } else if (!reduce && playingRef.current && !st.hover && now > st.idleUntil) {
          st.angle -= SPEED * dt;
        }
      }
      paint();
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (raf) return;
      last = 0;
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { rootMargin: "100px" });
    if (section.current) io.observe(section.current);
    return () => {
      io.disconnect();
      stop();
    };
  }, [paint, step]);

  /* ----------------------------- pointer ----------------------------- */
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const st = s.current;
    Object.assign(st, { down: true, axis: null, moved: false, x0: e.clientX, y0: e.clientY, lastX: e.clientX, lastT: performance.now() });
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const st = s.current;
    if (!st.down) return;
    if (!st.axis) {
      const dx = Math.abs(e.clientX - st.x0);
      const dy = Math.abs(e.clientY - st.y0);
      if (dx < 6 && dy < 6) return;
      st.axis = dx > dy ? "x" : "y";
      if (st.axis === "y") {
        st.down = false; // vertical gesture — let the page scroll
        return;
      }
      st.dragging = true;
      st.target = null;
      st.vel = 0;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const w = cards.current[0]?.offsetWidth || 260;
    const now = performance.now();
    const d = ((e.clientX - st.lastX) / (w * 1.1)) * step;
    st.angle += d;
    const dt = Math.max(now - st.lastT, 1) / 1000;
    st.vel = st.vel * 0.6 + (d / dt) * 0.4;
    st.lastX = e.clientX;
    st.lastT = now;
  };

  const endDrag = () => {
    const st = s.current;
    if (st.dragging) {
      st.moved = true;
      if (performance.now() - st.lastT > 80) st.vel = 0;
      if (Math.abs(st.vel) < 12) st.target = Math.round(st.angle / step) * step;
      st.idleUntil = performance.now() + IDLE;
    }
    st.down = false;
    st.dragging = false;
  };

  const current = entries[active];
  const stageVars = {
    "--cw": "min(clamp(150px, 40vw, 290px), calc((100svh - 400px) * 0.8))",
    perspective: "calc(var(--cw) * 5.2)",
  } as CSSProperties;

  return (
    <section
      ref={section}
      aria-labelledby="shop-by-category"
      aria-roledescription="carousel"
      className="relative flex min-h-[100svh] flex-col overflow-hidden bg-sand"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") shift(-1);
        else if (e.key === "ArrowRight") shift(1);
      }}
    >
      {/* Header */}
      <div className="container-x relative z-[2] pt-16 md:pt-20 xl:pt-24">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p data-reveal className="eyebrow flex items-center gap-3 text-ink/70">
              <span className="block h-px w-8 bg-ink/40" aria-hidden="true" />
              {copy.kicker}
            </p>
            <h2
              id="shop-by-category"
              data-reveal-text
              className="mt-4 text-[34px] leading-[1.02] font-semibold tracking-[-0.035em] md:text-[48px] xl:text-[56px]"
            >
              {copy.title}
            </h2>
            <p data-reveal className="mt-3 max-w-[30rem] text-[15px] leading-relaxed text-ink/65">
              {copy.body}
            </p>
          </div>
          <Link
            href={copy.cta.href}
            data-reveal
            className="group inline-flex shrink-0 items-center gap-3 self-start text-[13px] font-semibold tracking-[0.08em] uppercase md:self-end"
          >
            <span className="link-underline pb-1">{copy.cta.label}</span>
            <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>

      {/* Stage */}
      <div
        className="relative min-h-[300px] flex-1 cursor-grab touch-pan-y select-none active:cursor-grabbing"
        style={stageVars}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerEnter={(e) => e.pointerType === "mouse" && (s.current.hover = true)}
        onPointerLeave={() => (s.current.hover = false)}
        onClickCapture={(e) => {
          if (s.current.moved) {
            e.preventDefault();
            e.stopPropagation();
            s.current.moved = false;
          }
        }}
      >
        {/* Oversized watermark of the front category */}
        <p
          key={current.slug}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 animate-[fade_0.9s_var(--ease-out-soft)] text-center text-[clamp(72px,17vw,260px)] leading-none font-semibold tracking-[-0.05em] whitespace-nowrap text-ink/[0.045]"
        >
          {current.label}
        </p>

        {/* Orbit line + floor shadow */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 rounded-[50%] border border-ink/10"
            style={{ width: "calc(var(--cw) * 3.9)", height: "calc(var(--cw) * 0.3)", marginTop: "calc(var(--cw) * 0.45)" }}
          />
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 rounded-[50%] bg-ink/20 blur-2xl"
            style={{ width: "calc(var(--cw) * 1.5)", height: "calc(var(--cw) * 0.16)", marginTop: "calc(var(--cw) * 0.6)" }}
          />
        </div>

        {/* The ring */}
        <div
          className="absolute inset-0"
          style={{ transformStyle: "preserve-3d" }}
        >
          {entries.map((e, i) => {
            const look = cardLook(i, step, 0);
            const front = i === active;
            return (
              <Link
                key={e.slug}
                href={e.href}
                ref={(el) => {
                  cards.current[i] = el;
                }}
                aria-label={`Shop ${e.label}`}
                draggable={false}
                onFocus={() => goTo(i)}
                className="group absolute top-1/2 left-1/2 block aspect-[4/5] w-[var(--cw)] [backface-visibility:hidden] focus-visible:outline-offset-4"
                style={
                  {
                    marginLeft: "calc(var(--cw) / -2)",
                    marginTop: "calc(var(--cw) * -0.625)",
                    transform: look.transform,
                    opacity: look.opacity,
                    "--shade": look.shade,
                  } as CSSProperties
                }
              >
                <div className="relative h-full w-full overflow-hidden rounded-[14px] bg-sand-2 shadow-[0_40px_60px_-34px_rgb(20_20_20/0.55)] ring-1 ring-black/[0.06]">
                  {e.image ? (
                    <Image
                      src={e.image}
                      alt=""
                      fill
                      draggable={false}
                      sizes="(min-width: 768px) 290px, 40vw"
                      className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-out-soft)] group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-placeholder">
                      <SolMark className="h-5 w-auto text-ink/15" />
                    </div>
                  )}
                  {/* Side cards fall into shade */}
                  <div aria-hidden="true" className="absolute inset-0 bg-ink" style={{ opacity: "var(--shade)" }} />
                  <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-2 bg-white/92 px-3 py-2.5 backdrop-blur-sm md:inset-x-3 md:bottom-3 md:px-4 md:py-3">
                    <span className="min-w-0 truncate text-[12px] font-semibold tracking-[-0.01em] md:text-[14px]">{e.label}</span>
                    <span
                      className={clsx(
                        "hidden size-7 shrink-0 items-center justify-center rounded-full transition-colors duration-500 md:flex",
                        front ? "bg-ink text-white" : "border border-ink/15",
                      )}
                      aria-hidden="true"
                    >
                      <ArrowRightIcon className="size-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Caption + controls */}
      <div className="container-x relative z-[2] pb-10 md:pb-12">
        <div className="flex flex-col gap-5 border-t border-ink/15 pt-5 md:flex-row md:items-center md:justify-between md:gap-8">
          <div key={current.slug} className="flex min-w-0 items-baseline gap-4 animate-[fade_0.6s_var(--ease-out-soft)]" aria-live="polite">
            <span className="text-[12px] font-semibold tracking-[0.14em] text-ink/40 tabular-nums">
              {pad(active + 1)} / {pad(n)}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[22px] leading-tight font-semibold tracking-[-0.03em] md:text-[28px]">{current.label}</span>
              <span className="mt-0.5 block text-[12px] text-muted">
                {styles(current.count)}
                {current.from && <> · from {current.from}</>}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button type="button" onClick={() => shift(-1)} aria-label="Previous category" className="ctrl">
              <ChevronLeftIcon className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "Pause rotation" : "Play rotation"}
              aria-pressed={!playing}
              className="ctrl"
            >
              {playing ? (
                <svg viewBox="0 0 20 20" className="size-4" fill="currentColor" aria-hidden="true">
                  <rect x="5" y="4" width="3.2" height="12" rx="0.6" />
                  <rect x="11.8" y="4" width="3.2" height="12" rx="0.6" />
                </svg>
              ) : (
                <svg viewBox="0 0 20 20" className="size-4" fill="currentColor" aria-hidden="true">
                  <path d="M6 4.2v11.6a.6.6 0 0 0 .9.5l9.2-5.8a.6.6 0 0 0 0-1L6.9 3.7a.6.6 0 0 0-.9.5Z" />
                </svg>
              )}
            </button>
            <button type="button" onClick={() => shift(1)} aria-label="Next category" className="ctrl">
              <ChevronRightIcon className="size-5" />
            </button>
            <Link
              href={current.href}
              className="ml-2 inline-flex h-11 flex-1 items-center justify-center gap-2.5 bg-ink px-6 text-[12px] font-semibold tracking-[0.1em] text-white uppercase transition-colors hover:bg-ink/85 md:flex-none"
            >
              Shop {current.label}
              <ArrowRightIcon className="size-4" />
            </Link>
          </div>
        </div>

        {/* Every category, by name */}
        <ul className="no-scrollbar -mx-4 mt-6 flex gap-x-6 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:justify-center md:gap-x-8 md:px-0">
          {entries.map((e, i) => (
            <li key={e.slug} className="shrink-0">
              <button
                type="button"
                onClick={() => goTo(i)}
                aria-current={i === active ? "true" : undefined}
                className={clsx(
                  "relative py-1.5 text-[12px] font-medium tracking-[0.06em] whitespace-nowrap uppercase transition-colors duration-300",
                  i === active ? "text-ink" : "text-ink/40 hover:text-ink/75",
                )}
              >
                {e.label}
                <span
                  aria-hidden="true"
                  className={clsx(
                    "absolute inset-x-0 bottom-0 h-px origin-left bg-ink transition-transform duration-500 ease-[var(--ease-out-soft)]",
                    i === active ? "scale-x-100" : "scale-x-0",
                  )}
                />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
