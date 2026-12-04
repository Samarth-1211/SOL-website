"use client";

import Image, { getImageProps } from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { gsap } from "gsap";
import { ButtonLink, buttonClass } from "@/components/ui/Button";
import { useBag } from "@/components/bag/BagProvider";
import {
  ArrowRightIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  PlusIcon,
} from "@/components/icons/UiIcons";
import { whenIntroDone } from "@/components/intro/introSignal";
import type { HeroLook, hero as heroCopy } from "@/data/home";

export type ResolvedPiece = {
  slug: string;
  x?: number;
  y?: number;
  name: string;
  colour: string;
  price: string;
  href: string;
  image?: string;
  sizes: string[];
};

export type ResolvedLook = Omit<HeroLook, "pieces"> & { pieces: ResolvedPiece[]; total: string };

/** Seconds each look stays on screen. */
const DURATION = 7;
/** Hero photography is 16:9 (1672 × 941) — used to pin hotspots to the cropped image. */
const RATIO = 1672 / 941;
const pad = (n: number) => String(n).padStart(2, "0");

/** Positions an overlay exactly over an `object-cover` image (needs a size container). */
function coverBox(focus: number): CSSProperties {
  const w = `max(100cqw, calc(100cqh * ${RATIO}))`;
  const h = `max(100cqh, calc(100cqw / ${RATIO}))`;
  return {
    width: w,
    height: h,
    left: `calc((100cqw - ${w}) * ${focus})`,
    top: `calc((100cqh - ${h}) * 0.5)`,
  };
}

/**
 * One slide's photo. Phones get the portrait (9:16) cut through <picture>,
 * so each device downloads only the version it shows.
 */
function HeroPicture({ look, first }: { look: ResolvedLook; first: boolean }) {
  const common = { alt: look.alt, fill: true, quality: 90 } as const;
  const { props } = getImageProps({
    ...common,
    src: look.image,
    sizes: "(min-width: 1024px) 60vw, 100vw",
    loading: first ? "eager" : "lazy",
    fetchPriority: first ? "high" : "low",
  });
  const mobile = look.mobileImage ? getImageProps({ ...common, src: look.mobileImage, sizes: "100vw" }).props : null;
  const fx = `${look.focus * 100}% 50%`;
  return (
    <picture>
      {mobile && <source media="(max-width: 767px)" srcSet={mobile.srcSet} sizes={mobile.sizes} />}
      <img
        {...props}
        alt={look.alt}
        className={clsx("object-cover object-(--fx)", mobile && "max-md:object-[50%_50%]")}
        style={{ ...props.style, ["--fx" as string]: fx }}
      />
    </picture>
  );
}

export function HeroCarousel({ looks, copy }: { looks: ResolvedLook[]; copy: typeof heroCopy }) {
  const count = looks.length;
  const [index, setIndex] = useState(0);
  const [shopOpen, setShopOpen] = useState(false);
  const [hot, setHot] = useState<string | null>(null);

  const root = useRef<HTMLElement>(null);
  const current = useRef(0);
  const dir = useRef(1);
  const ready = useRef(false);
  const transition = useRef<gsap.core.Timeline | null>(null);
  const progress = useRef<gsap.core.Tween | null>(null);
  const kenBurns = useRef<gsap.core.Tween | null>(null);
  const pauses = useRef(new Set<string>());
  const reduce = useRef(false);

  const q = useCallback((sel: string) => gsap.utils.toArray<HTMLElement>(sel, root.current), []);

  /* ---------------- autoplay ---------------- */
  const syncPause = useCallback(() => {
    const paused = pauses.current.size > 0;
    progress.current?.paused(paused);
    kenBurns.current?.paused(paused);
  }, []);

  const pause = useCallback(
    (reason: string, on: boolean) => {
      if (on) pauses.current.add(reason);
      else pauses.current.delete(reason);
      syncPause();
    },
    [syncPause],
  );

  const go = useCallback(
    (to: number, direction?: number) => {
      const from = current.current;
      const next = ((to % count) + count) % count;
      if (next === from) return;
      dir.current = direction ?? (next > from ? 1 : -1);
      current.current = next;
      setIndex(next);
      setShopOpen(false);
    },
    [count],
  );

  const startCycle = useCallback(
    (i: number) => {
      progress.current?.kill();
      kenBurns.current?.kill();
      // Story-style: looks already seen stay filled, the rest are empty.
      const bars = q("[data-progress]");
      bars.forEach((bar, n) => gsap.set(bar, { scaleX: n < i ? 1 : 0 }));
      if (reduce.current || count < 2) return;
      const media = q("[data-media]")[i];
      if (media) kenBurns.current = gsap.to(media, { scale: 1.1, duration: DURATION + 3, ease: "none" });
      progress.current = gsap.fromTo(
        bars[i],
        { scaleX: 0 },
        { scaleX: 1, duration: DURATION, ease: "none", onComplete: () => go(i + 1, 1) },
      );
      syncPause();
    },
    [count, go, q, syncPause],
  );

  /* ---------------- entrance (after the intro curtain) ---------------- */
  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = root.current;
    if (!el) return;

    const moments = q("[data-moment]");
    const slides = q("[data-slide]");
    gsap.set(moments.slice(1), { yPercent: 110, autoAlpha: 0 });
    gsap.set(slides.slice(1), { clipPath: "inset(0% 0% 0% 100%)" });

    let tl: gsap.core.Timeline | null = null;
    const unsubscribe = whenIntroDone(() => {
      if (reduce.current || !document.documentElement.classList.contains("motion")) {
        gsap.set(q("[data-hero-in], [data-hero-line], [data-slide='0'] [data-hotspot]"), { autoAlpha: 1 });
        ready.current = true;
        startCycle(0);
        return;
      }
      tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: () => {
          ready.current = true;
          startCycle(current.current);
        },
      });
      tl.fromTo(q("[data-media]")[0], { scale: 1.28 }, { scale: 1, duration: 2.6, ease: "expo.out" }, 0)
        .fromTo(q("[data-hero-line]"), { yPercent: 110, autoAlpha: 1 }, { yPercent: 0, duration: 1.2, stagger: 0.12, ease: "expo.out" }, 0.25)
        .fromTo(q("[data-hero-in]:not([data-late])"), { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.09 }, 0.45)
        .fromTo(q("[data-hero-in][data-late]"), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.1, clearProps: "transform" }, 1.3)
        .fromTo(
          q("[data-slide='0'] [data-hotspot]"),
          { autoAlpha: 0, scale: 0 },
          { autoAlpha: 1, scale: 1, duration: 0.6, stagger: 0.1, ease: "back.out(2.2)" },
          1.1,
        );
    });

    // Pause when the hero is off screen or the tab is hidden.
    const io = new IntersectionObserver(([entry]) => pause("offscreen", !entry.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    const onVisibility = () => pause("hidden", document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      unsubscribe();
      tl?.kill();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      progress.current?.kill();
      kenBurns.current?.kill();
      transition.current?.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------------- look change ---------------- */
  const shown = useRef(0);
  useEffect(() => {
    const from = shown.current;
    const to = index;
    if (from === to) return;
    shown.current = to;

    transition.current?.progress(1).kill();
    progress.current?.kill();
    kenBurns.current?.kill();

    q("[data-progress]").forEach((bar, n) => gsap.set(bar, { scaleX: n < to ? 1 : 0 }));

    const slides = q("[data-slide]");
    const media = q("[data-media]");
    const moments = q("[data-moment]");
    const d = dir.current;
    const fast = reduce.current;

    slides.forEach((s, i) => gsap.set(s, { zIndex: i === to ? 2 : i === from ? 1 : 0 }));

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(slides[from], { clipPath: "inset(0% 0% 0% 100%)" });
        gsap.set(media[from], { xPercent: 0, scale: 1 });
        gsap.set(q(`[data-slide='${from}'] [data-hotspot]`), { autoAlpha: 0 });
        if (ready.current) startCycle(to);
      },
    });
    transition.current = tl;

    if (fast) {
      tl.set(slides[to], { clipPath: "inset(0% 0% 0% 0%)" })
        .set(moments[from], { autoAlpha: 0 })
        .set(moments[to], { autoAlpha: 1, yPercent: 0 })
        .set(q(`[data-slide='${to}'] [data-hotspot]`), { autoAlpha: 1, scale: 1 });
      return;
    }

    tl.fromTo(
      slides[to],
      { clipPath: d > 0 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" },
      { clipPath: "inset(0% 0% 0% 0%)", duration: 1.35, ease: "power4.inOut" },
      0,
    )
      .fromTo(media[to], { scale: 1.25, xPercent: d * 10 }, { scale: 1, xPercent: 0, duration: 2, ease: "expo.out" }, 0.1)
      .to(media[from], { xPercent: -d * 14, duration: 1.35, ease: "power4.inOut" }, 0)
      .to(moments[from], { yPercent: -110, duration: 0.55, ease: "power3.in" }, 0)
      .set(moments[from], { autoAlpha: 0 })
      .fromTo(moments[to], { yPercent: 110, autoAlpha: 1 }, { yPercent: 0, duration: 1, ease: "expo.out" }, 0.5)
      .fromTo(
        q(`[data-slide='${to}'] [data-hotspot]`),
        { autoAlpha: 0, scale: 0 },
        { autoAlpha: 1, scale: 1, duration: 0.6, stagger: 0.08, ease: "back.out(2.2)" },
        1,
      );
  }, [index, q, startCycle]);

  useEffect(() => {
    pause("shop", shopOpen);
  }, [shopOpen, pause]);

  /* ---------------- input ---------------- */
  const swipe = useRef<{ x: number; y: number } | null>(null);

  const look = looks[index];

  return (
    <section
      ref={root}
      aria-roledescription="carousel"
      aria-label="S.O.L lifestyle looks"
      onFocusCapture={() => pause("focus", true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) pause("focus", false);
      }}
      className="relative bg-sand lg:grid lg:min-h-[max(640px,calc(100svh-100px))] lg:grid-cols-[minmax(0,40fr)_minmax(0,60fr)]"
    >
      {/* ---------------- Image stage ---------------- */}
      <div
        className="relative h-[min(64svh,620px)] min-h-[400px] touch-pan-y overflow-hidden bg-sand-2 lg:order-2 lg:h-full lg:min-h-0"
        onMouseEnter={() => pause("hover", true)}
        onMouseLeave={() => pause("hover", false)}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse") swipe.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          const s = swipe.current;
          swipe.current = null;
          if (!s) return;
          const dx = e.clientX - s.x;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - s.y)) go(index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
        }}
      >
        {looks.map((l, i) => (
          <div
            key={l.image}
            id={`hero-look-${i}`}
            data-slide={i}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}: ${l.title}`}
            aria-hidden={i !== index}
            inert={i !== index}
            className="absolute inset-0 overflow-hidden"
            style={i === 0 ? { zIndex: 2 } : { zIndex: 0, clipPath: "inset(0% 0% 0% 100%)" }}
          >
            <div
              data-media
              className="absolute inset-0 [container-type:size] will-change-transform"
              style={{ transformOrigin: `${l.focus * 100}% 55%` }}
            >
              <HeroPicture look={l} first={i === 0} />

              {/* Shoppable hotspots, pinned to the garments (desktop). */}
              <div className="absolute hidden lg:block" style={coverBox(l.focus)}>
                {l.pieces.map((p) =>
                  p.x == null || p.y == null ? null : (
                    <Hotspot key={p.slug} piece={p} active={hot === p.slug} onHover={setHot} />
                  ),
                )}
              </div>
            </div>
          </div>
        ))}

        <ShopTheLook
          looks={looks}
          index={index}
          open={shopOpen}
          setOpen={setShopOpen}
          onHover={setHot}
        />

        {/* Counter (mobile) */}
        <p
          data-hero-in
          data-late
          aria-hidden="true"
          className="absolute top-4 right-4 z-[3] bg-white/90 px-2.5 py-1 text-[11px] font-semibold tracking-[0.14em] text-ink tabular-nums lg:hidden"
        >
          {pad(index + 1)} / {pad(count)}
        </p>
      </div>

      {/* ---------------- Copy ---------------- */}
      <div className="container-x relative z-[1] flex flex-col py-9 sm:py-12 lg:order-1 lg:max-w-none lg:justify-between lg:py-12 lg:pr-10 xl:py-14 xl:pr-16">
        <p data-hero-in className="eyebrow flex items-center gap-3 text-ink/70">
          <span className="block h-px w-8 bg-ink/40" aria-hidden="true" />
          {copy.kicker}
        </p>

        <div className="mt-6 lg:mt-10">
          <h1 className="text-[38px] leading-[0.98] tracking-[-0.04em] sm:text-[56px] lg:text-[clamp(44px,min(4.7vw,8.5svh),84px)]">
            <span className="sr-only">{copy.title}</span>
            <span aria-hidden="true" className="block">
              <span className="block overflow-hidden pb-[0.08em]">
                <span data-hero-line className="block font-light text-ink/60">
                  {copy.lead}
                </span>
              </span>
              <span className="grid grid-cols-[minmax(0,1fr)] overflow-hidden pb-[0.14em]">
                {looks.map((l, i) => (
                  <span
                    key={l.image}
                    data-moment={i}
                    {...(i === 0 ? { "data-hero-line": "" } : {})}
                    className="col-start-1 row-start-1 block font-semibold text-balance"
                    style={i === 0 ? undefined : { visibility: "hidden" }}
                  >
                    {l.moment}
                  </span>
                ))}
              </span>
            </span>
          </h1>

          <p data-hero-in className="mt-6 max-w-[34rem] text-[15px] leading-[1.65] text-ink/75 md:text-[16px] lg:mt-7">
            {copy.body}
          </p>

          <div data-hero-in className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={copy.primary.href} className="group gap-3 whitespace-nowrap">
              {copy.primary.label}
              <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
            </ButtonLink>
            <ButtonLink href={copy.secondary.href} variant="outline" className="whitespace-nowrap">
              {copy.secondary.label}
            </ButtonLink>
          </div>
        </div>

        {/* Look index: counter, title + note, arrows, segmented progress. */}
        <div data-hero-in className="mt-14 border-t border-ink/10 pt-7 lg:mt-12">
          <div className="flex items-start gap-5 sm:gap-8">
            <p className="shrink-0 pt-[3px] text-[12px] font-semibold tracking-[0.16em] tabular-nums" aria-hidden="true">
              {pad(index + 1)}
              <span className="text-ink/30"> / {pad(count)}</span>
            </p>
            <div className="min-w-0 flex-1" aria-live="polite">
              <p key={index} className="animate-[fade_0.7s_var(--ease-out-soft)]">
                <span className="sr-only">Look {index + 1} of {count}: </span>
                <span className="block text-[15px] font-semibold tracking-[-0.01em]">{look.title}</span>
                <span className="mt-1.5 block text-[13px] leading-relaxed text-ink/55">{look.note}</span>
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              {[
                { label: "Previous look", step: -1, Icon: ChevronLeftIcon },
                { label: "Next look", step: 1, Icon: ChevronRightIcon },
              ].map(({ label, step, Icon }) => (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  onClick={() => go(index + step, step)}
                  className="flex size-10 items-center justify-center rounded-full border border-ink/15 transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-white"
                >
                  <Icon className="size-[18px]" />
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}>
            {looks.map((l, i) => (
              <button
                key={l.image}
                type="button"
                aria-label={`Look ${i + 1}: ${l.title}`}
                aria-current={i === index ? "true" : undefined}
                onClick={() => go(i)}
                className="group py-3"
              >
                <span className="relative block h-px overflow-hidden bg-ink/15 transition-colors group-hover:bg-ink/35">
                  <span
                    data-progress={i}
                    className="absolute inset-0 origin-left bg-ink"
                    style={{ transform: i < index ? "scaleX(1)" : "scaleX(0)" }}
                  />
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Hotspot — a pulsing dot on a garment, with a product tooltip        */
/* ------------------------------------------------------------------ */
function Hotspot({
  piece,
  active,
  onHover,
}: {
  piece: ResolvedPiece;
  active: boolean;
  onHover: (slug: string | null) => void;
}) {
  const below = (piece.y ?? 50) < 22;
  const align = (piece.x ?? 50) > 74 ? "right" : (piece.x ?? 50) < 26 ? "left" : "center";
  return (
    <Link
      href={piece.href}
      data-hotspot
      data-active={active || undefined}
      onMouseEnter={() => onHover(piece.slug)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(piece.slug)}
      onBlur={() => onHover(null)}
      aria-label={`${piece.name}, ${piece.colour}, ${piece.price}`}
      className="group/hs absolute z-[1] -translate-x-1/2 -translate-y-1/2 p-2"
      style={{ left: `${piece.x}%`, top: `${piece.y}%` }}
    >
      <span className="relative flex size-6 items-center justify-center">
        <span className="hotspot-pulse absolute inset-0 rounded-full bg-white/45" aria-hidden="true" />
        <span
          aria-hidden="true"
          className="relative flex size-[22px] items-center justify-center rounded-full bg-white text-ink shadow-[0_2px_12px_rgba(0,0,0,0.25)] transition-transform duration-300 group-hover/hs:scale-110 group-data-[active]/hs:scale-110"
        >
          <PlusIcon className="size-3.5 transition-transform duration-300 group-hover/hs:rotate-90 group-data-[active]/hs:rotate-90" />
        </span>
      </span>
      <span
        aria-hidden="true"
        className={clsx(
          "pointer-events-none absolute w-max max-w-[230px] bg-white px-4 py-3 text-left text-ink opacity-0 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.35)] transition-[opacity,translate] duration-300",
          "group-hover/hs:translate-y-0 group-hover/hs:opacity-100 group-focus-visible/hs:translate-y-0 group-focus-visible/hs:opacity-100 group-data-[active]/hs:translate-y-0 group-data-[active]/hs:opacity-100",
          below ? "top-full mt-1 -translate-y-1" : "bottom-full mb-1 translate-y-1",
          align === "center" && "left-1/2 -translate-x-1/2",
          align === "left" && "left-0",
          align === "right" && "right-0",
        )}
      >
        <span className="block text-[13px] leading-snug font-semibold">{piece.name}</span>
        <span className="mt-0.5 flex items-center justify-between gap-4 text-[12px] text-muted">
          <span>{piece.colour}</span>
          <span className="text-ink">{piece.price}</span>
        </span>
      </span>
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/*  Shop the look — a quiet bar that opens into the full outfit:       */
/*  each piece with its price and size, the total, and one button to   */
/*  add the complete look to the bag.                                   */
/* ------------------------------------------------------------------ */
function ShopTheLook({
  looks,
  index,
  open,
  setOpen,
  onHover,
}: {
  looks: ResolvedLook[];
  index: number;
  open: boolean;
  setOpen: (open: boolean) => void;
  onHover: (slug: string | null) => void;
}) {
  const look = looks[index];
  const { add } = useBag();
  const box = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [showMissing, setShowMissing] = useState(false);
  const [added, setAdded] = useState(false);

  const sizeOf = (p: ResolvedPiece) => (p.sizes.length === 1 ? p.sizes[0] : picked[p.slug]);
  const missing = look.pieces.filter((p) => !sizeOf(p));

  // Fresh status for each look.
  const [shownIndex, setShownIndex] = useState(index);
  if (shownIndex !== index) {
    setShownIndex(index);
    setShowMissing(false);
    setAdded(false);
  }

  // Close on Escape or a click outside.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: globalThis.KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  useEffect(() => {
    if (!added) return;
    const t = window.setTimeout(() => setAdded(false), 2600);
    return () => window.clearTimeout(t);
  }, [added]);

  const addAll = () => {
    if (missing.length) {
      setShowMissing(true);
      return;
    }
    look.pieces.forEach((p) => add({ slug: p.slug, size: sizeOf(p)!, colour: p.colour }));
    setShowMissing(false);
    setAdded(true);
  };

  return (
    <div
      ref={box}
      data-hero-in
      data-late
      className={clsx(
        "absolute right-4 bottom-4 left-4 z-[4] sm:left-auto sm:w-[380px] lg:right-6 lg:bottom-6 xl:right-8 xl:bottom-8",
        // Phones: the open outfit rises as a bottom sheet over the page.
        open && "max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:z-[60]",
      )}
    >
      {open && (
        <div aria-hidden="true" onClick={() => setOpen(false)} className="fixed inset-0 -z-10 animate-[fade_0.3s_ease] bg-black/35 sm:hidden" />
      )}
      <div className="bg-white text-ink shadow-[0_24px_48px_-20px_rgba(0,0,0,0.45)]">
        {/* Drop-up: the complete outfit */}
        <div
          id="hero-shop-look"
          className={clsx(
            "grid transition-[grid-template-rows] duration-500 ease-[var(--ease-out-soft)]",
            open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
          )}
        >
          <div className="overflow-hidden" inert={!open}>
            <div className="flex items-start justify-between gap-4 px-5 pt-5">
              <div>
                <p className="eyebrow text-muted">Styled by S.O.L</p>
                <p className="mt-1.5 text-[16px] font-semibold tracking-[-0.01em]">{look.title}</p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setOpen(false)}
                className="-mt-1 -mr-2 flex size-9 items-center justify-center text-ink/60 transition-colors hover:text-ink"
              >
                <CloseIcon className="size-5" />
              </button>
            </div>

            <ul data-lenis-prevent className="mt-4 max-h-[48svh] divide-y sm:max-h-[min(320px,34svh)] divide-line overflow-y-auto px-5">
              {look.pieces.map((p) => {
                const need = showMissing && !sizeOf(p);
                return (
                  <li
                    key={p.slug}
                    className="flex gap-3.5 py-3.5"
                    onMouseEnter={() => onHover(p.slug)}
                    onMouseLeave={() => onHover(null)}
                  >
                    <Link href={p.href} className="group relative block h-[68px] w-[54px] shrink-0 overflow-hidden bg-placeholder">
                      {p.image && (
                        <Image
                          src={p.image}
                          alt={p.name}
                          fill
                          sizes="54px"
                          className="object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      )}
                    </Link>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-3">
                        <Link href={p.href} className="truncate text-[13px] font-medium hover:underline">
                          {p.name}
                        </Link>
                        <span className="shrink-0 text-[13px] tabular-nums">{p.price}</span>
                      </div>
                      <p className="text-[12px] text-muted">{p.colour}</p>
                      {p.sizes.length > 1 ? (
                        <label className="relative mt-2 inline-flex">
                          <span className="sr-only">Size for {p.name}</span>
                          <select
                            value={picked[p.slug] ?? ""}
                            onChange={(e) => {
                              setPicked((prev) => ({ ...prev, [p.slug]: e.target.value }));
                              setAdded(false);
                            }}
                            className={clsx(
                              "h-8 cursor-pointer appearance-none border bg-white pr-8 pl-3 text-[12px] outline-none transition-colors focus-visible:border-ink",
                              need ? "border-ink" : "border-line hover:border-ink/40",
                              !picked[p.slug] && "text-muted",
                            )}
                          >
                            <option value="" disabled>
                              Select size
                            </option>
                            {p.sizes.map((s) => (
                              <option key={s} value={s} className="text-ink">
                                {s}
                              </option>
                            ))}
                          </select>
                          <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-2 size-4 -translate-y-1/2" />
                        </label>
                      ) : (
                        <p className="mt-2 text-[12px] text-muted">One size</p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="border-t border-line px-5 pt-4 pb-5">
              <div className="flex items-baseline justify-between">
                <span className="text-[13px] text-ink/70">The complete look · {look.pieces.length} pieces</span>
                <span className="text-[15px] font-semibold tabular-nums">{look.total}</span>
              </div>
              <button type="button" onClick={addAll} className={buttonClass("solid", "mt-4 w-full gap-2.5")}>
                {added ? (
                  <>
                    <CheckIcon className="size-4" /> Added to bag
                  </>
                ) : (
                  "Add the complete look"
                )}
              </button>
              <p className="mt-2.5 min-h-[1lh] text-center text-[12px] text-muted" aria-live="polite">
                {added ? (
                  <Link href="/bag" className="text-ink underline underline-offset-4">
                    View bag
                  </Link>
                ) : showMissing && missing.length ? (
                  `Choose a size for ${missing.length === 1 ? "the highlighted piece" : `the ${missing.length} highlighted pieces`}`
                ) : (
                  "Or tap a piece to shop it on its own"
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Bar — no price here; it opens the outfit. */}
        <button
          type="button"
          aria-expanded={open}
          aria-controls="hero-shop-look"
          onClick={() => setOpen(!open)}
          className={clsx(
            "group flex w-full items-center gap-3.5 px-4 py-3 text-left transition-colors",
            open && "border-t border-line",
          )}
        >
          <span className="flex -space-x-2.5" aria-hidden="true">
            {look.pieces.slice(0, 4).map((p) => (
              <span key={p.slug} className="relative block size-8 overflow-hidden rounded-full bg-placeholder ring-2 ring-white">
                {p.image && <Image src={p.image} alt="" fill sizes="32px" className="object-cover" />}
              </span>
            ))}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[12px] font-semibold tracking-[0.12em] uppercase">Shop the look</span>
            <span className="block text-[12px] text-muted">{look.pieces.length} pieces, styled together</span>
          </span>
          <span className="flex size-8 items-center justify-center rounded-full border border-ink/15 transition-colors duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-white">
            <PlusIcon className={clsx("size-4 transition-transform duration-300", open && "rotate-45")} />
          </span>
        </button>
      </div>
    </div>
  );
}
