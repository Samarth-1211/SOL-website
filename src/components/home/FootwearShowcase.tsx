"use client";

import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRightIcon } from "@/components/icons/UiIcons";
import { ButtonLink } from "@/components/ui/Button";
import type { footwearEdit } from "@/data/home";

gsap.registerPlugin(ScrollTrigger);

export type Pair = {
  slug: string;
  name: string;
  colour: string;
  price: string;
  image: string;
  isNew?: boolean;
};

/** How long each pair holds the stage when it's cycling on its own. */
const HOLD_MS = 4200;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The Sneaker Edit — a dark band that gives footwear its own moment.
 *
 *  Desktop: a large stage on the left, the line-up on the right. Hovering
 *  (or tabbing to) a pair wipes it onto the stage; the stage leans gently
 *  toward the pointer. While the section is on screen and nobody is
 *  interacting, the stage moves through the pairs by itself, with a hairline
 *  timer under the active row.
 *  Phones: a swipeable rail of large cards.
 *  Behind it all, a band of outlined words slides sideways as you scroll.
 */
export function FootwearShowcase({ copy, pairs }: { copy: typeof footwearEdit; pairs: Pair[] }) {
  const n = pairs.length;
  const [active, setActive] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [inView, setInView] = useState(false);
  const [held, setHeld] = useState(false);

  const section = useRef<HTMLElement>(null);
  const band = useRef<HTMLDivElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const activeRef = useRef(0);

  const select = useCallback((i: number) => {
    if (i === activeRef.current) return;
    setPrev(activeRef.current);
    activeRef.current = i;
    setActive(i);
  }, []);

  // Wipe the incoming pair up over the outgoing one (which stays put underneath).
  useEffect(() => {
    const layer = layers.current[active];
    if (prev === null || !layer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const easing = "cubic-bezier(0.76, 0, 0.24, 1)";
    const wipe = layer.animate([{ clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)" }], { duration: 950, easing });
    const img = layer.firstElementChild as HTMLElement | null;
    const push = img?.animate([{ transform: "scale(1.14)" }, { transform: "scale(1)" }], {
      duration: 1600,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    });
    return () => {
      wipe.cancel();
      push?.cancel();
    };
  }, [active, prev]);

  // Only cycle while the section is actually on screen (and never with reduced motion).
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting && !still), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const cycling = inView && !held && n > 1;
  useEffect(() => {
    if (!cycling) return;
    const id = window.setTimeout(() => select((active + 1) % n), HOLD_MS);
    return () => window.clearTimeout(id);
  }, [cycling, active, n, select]);

  // Outlined words drift sideways with scroll.
  useEffect(() => {
    const el = band.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tween = gsap.fromTo(
      el,
      { xPercent: 0 },
      {
        xPercent: -28,
        ease: "none",
        scrollTrigger: { trigger: section.current, start: "top bottom", end: "bottom top", scrub: 0.8 },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  const lean = (e: PointerEvent<HTMLElement>) => {
    const el = tilt.current;
    if (!el || e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `translate3d(${(-x * 14).toFixed(1)}px, ${(-y * 14).toFixed(1)}px, 0) scale(1.04)`;
  };
  const settle = () => {
    if (tilt.current) tilt.current.style.transform = "";
  };

  const current = pairs[active];
  const words = [...copy.marquee, ...copy.marquee];

  return (
    <section
      ref={section}
      aria-labelledby="sneaker-edit-title"
      className="relative mt-14 overflow-hidden bg-ink pt-16 pb-16 text-white md:mt-24 md:pt-24 md:pb-24"
    >
      {/* Scroll band */}
      <div aria-hidden="true" className="pointer-events-none overflow-hidden select-none">
        <div ref={band} className="flex w-max gap-[0.5em] text-[18vw] leading-[0.9] font-semibold tracking-[-0.04em] whitespace-nowrap uppercase md:text-[11vw]">
          {words.map((w, i) => (
            <span key={i} className="sneaker-outline">
              {w}
              <span className="ml-[0.5em]">·</span>
            </span>
          ))}
        </div>
      </div>

      <div className="container-x relative -mt-[6vw] md:-mt-[4vw]">
        {/* Header */}
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-12">
          <div className="max-w-2xl">
            <p data-reveal className="eyebrow text-white/60">
              {copy.kicker}
            </p>
            <h2
              id="sneaker-edit-title"
              data-reveal-text
              className="mt-3 text-[32px] leading-[1.05] font-semibold tracking-[-0.025em] md:text-[52px]"
            >
              {copy.title}
            </h2>
            <p data-reveal className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/70 md:text-[16px]">
              {copy.body}
            </p>
          </div>
          <div data-reveal className="flex flex-col items-start gap-4 md:items-end">
            <ButtonLink href={copy.cta.href} variant="light">
              {copy.cta.label}
            </ButtonLink>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-white/55">
              {copy.perks.map((p) => (
                <li key={p} className="flex items-center gap-2">
                  <span aria-hidden="true" className="size-1 rounded-full bg-white/40" />
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Desktop: stage + line-up */}
        <div
          className="mt-12 hidden gap-10 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:mt-16 xl:gap-16"
          onMouseEnter={() => setHeld(true)}
          onMouseLeave={() => setHeld(false)}
          onFocusCapture={() => setHeld(true)}
          onBlurCapture={() => setHeld(false)}
        >
          <Link
            href={`/product/${current.slug}`}
            aria-label={`${current.name}, ${current.price} — view product`}
            onPointerMove={lean}
            onPointerLeave={settle}
            data-reveal-image
            className="group relative block aspect-[4/5] w-full max-w-[min(600px,calc((100svh-120px)*0.8))] overflow-hidden bg-white/5"
          >
            <div ref={tilt} className="absolute -inset-4 transition-transform duration-700 ease-[var(--ease-out-soft)]">
              {pairs.map((p, i) => (
                <div
                  key={p.slug}
                  ref={(el) => {
                    layers.current[i] = el;
                  }}
                  className={clsx("sneaker-layer absolute inset-0", i === active ? "is-active" : i === prev ? "is-prev" : "")}
                >
                  <Image
                    src={p.image}
                    alt={i === active ? p.name : ""}
                    fill
                    sizes="(min-width: 1280px) 600px, 48vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>

            <span className="absolute top-4 left-4 bg-white/92 px-2.5 py-1.5 text-[11px] font-semibold tracking-[0.12em] text-ink tabular-nums">
              {pad(active + 1)} / {pad(n)}
            </span>

            <div key={current.slug} className="sneaker-caption absolute inset-x-4 bottom-4 flex items-center justify-between gap-4 bg-white/95 px-4 py-3.5 text-ink backdrop-blur-sm">
              <div className="min-w-0">
                <p className="truncate text-[15px] font-semibold">{current.name}</p>
                <p className="mt-0.5 text-[13px] text-muted">
                  {current.colour} · <span className="font-semibold text-ink">{current.price}</span>
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-2 text-[11px] font-semibold tracking-[0.12em] uppercase">
                <span className="hidden lg:inline">View</span>
                <span className="inline-flex size-9 items-center justify-center rounded-full bg-ink text-white transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:translate-x-1">
                  <ArrowRightIcon className="size-4" />
                </span>
              </span>
            </div>
          </Link>

          <div className="flex flex-col justify-between">
            <ol data-reveal-stagger className="border-t border-white/12">
              {pairs.map((p, i) => {
                const on = i === active;
                return (
                  <li key={p.slug} className="relative border-b border-white/12">
                    <Link
                      href={`/product/${p.slug}`}
                      onMouseEnter={() => select(i)}
                      onFocus={() => select(i)}
                      aria-current={on ? "true" : undefined}
                      className={clsx(
                        "group/row grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-4 py-4 transition-colors duration-300 lg:py-5",
                        on ? "text-white" : "text-white/40 hover:text-white/80",
                      )}
                    >
                      <span className="text-[12px] tabular-nums">{pad(i + 1)}</span>
                      <span className="min-w-0">
                        <span
                          className={clsx(
                            "block truncate text-[19px] font-semibold tracking-[-0.01em] transition-transform duration-500 ease-[var(--ease-out-soft)] lg:text-[24px]",
                            on && "translate-x-2",
                          )}
                        >
                          {p.name}
                          {p.isNew && (
                            <span className="ml-3 align-middle text-[10px] font-semibold tracking-[0.14em] text-white/50 uppercase">New</span>
                          )}
                        </span>
                        <span
                          className={clsx(
                            "mt-0.5 block text-[12px] transition-[opacity,transform] duration-500 ease-[var(--ease-out-soft)]",
                            on ? "translate-x-2 text-white/55 opacity-100" : "opacity-0",
                          )}
                        >
                          {p.colour}
                        </span>
                      </span>
                      <span className="flex items-center gap-3 text-[14px] tabular-nums">
                        {p.price}
                        <ArrowRightIcon
                          className={clsx(
                            "size-4 transition-all duration-500 ease-[var(--ease-out-soft)]",
                            on ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0",
                          )}
                        />
                      </span>
                    </Link>
                    {on && cycling && (
                      <span
                        aria-hidden="true"
                        className="sneaker-timer absolute bottom-[-1px] left-0 h-px w-full bg-white"
                        style={{ animationDuration: `${HOLD_MS}ms` }}
                      />
                    )}
                  </li>
                );
              })}
            </ol>
            <p className="mt-6 text-[12px] text-white/45">Hover a pair to bring it forward — click to shop it.</p>
          </div>
        </div>

        {/* Phones: swipe rail */}
        <ul className="rail -mx-4 mt-10 auto-cols-[78%] gap-3 px-4 [scroll-padding-inline:16px] sm:auto-cols-[46%] md:hidden">
          {pairs.map((p, i) => (
            <li key={p.slug}>
              <Link href={`/product/${p.slug}`} className="block">
                <div className="relative aspect-[4/5] overflow-hidden bg-white/5">
                  <Image src={p.image} alt={p.name} fill sizes="(min-width: 640px) 46vw, 78vw" className="object-cover" />
                  <span className="absolute top-3 left-3 bg-white/92 px-2 py-1 text-[10px] font-semibold tracking-[0.12em] text-ink tabular-nums">
                    {pad(i + 1)} / {pad(n)}
                  </span>
                </div>
                <div className="mt-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-semibold">{p.name}</p>
                    <p className="mt-0.5 text-[12px] text-white/55">{p.colour}</p>
                  </div>
                  <p className="shrink-0 text-[14px] font-semibold">{p.price}</p>
                </div>
              </Link>
            </li>
          ))}
          <li>
            <Link
              href={copy.cta.href}
              className="flex aspect-[4/5] flex-col items-start justify-end gap-3 border border-white/20 p-5"
            >
              <span className="text-[22px] leading-tight font-semibold tracking-[-0.01em]">See every pair</span>
              <span className="inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.12em] uppercase">
                {copy.cta.label} <ArrowRightIcon className="size-4" />
              </span>
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
