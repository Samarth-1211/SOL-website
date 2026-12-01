"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";
import { useIntro } from "@/components/providers/IntroProvider";
import { useInView, useReducedMotion, useWebGL } from "@/hooks/useEnv";
import { HeroCanvas } from "@/components/webgl";
import { createDriver } from "@/components/webgl/driver";
import { PulseButton } from "@/components/ui/PulseButton";
import { SearchBar } from "@/components/ui/SearchBar";
import { SolMark } from "@/components/brand/SolMark";
import { hero } from "@/data/home";

/** Slowly turning circular text badge with the S.O.L mark in the middle. */
function OrbitBadge() {
  const text = "Soul of Lifestyle — Drop 01 — ";
  return (
    <div data-hero-pop className="relative h-[clamp(96px,8vw,132px)] w-[clamp(96px,8vw,132px)]">
      <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full animate-[spin_24s_linear_infinite] motion-reduce:animate-none" aria-hidden="true">
        <defs>
          <path id="orbit-path" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        </defs>
        <text className="fill-paper/80 font-grotesk text-[15px] font-medium uppercase">
          <textPath href="#orbit-path" textLength="486" lengthAdjust="spacing">
            {text}
          </textPath>
        </text>
      </svg>
      <div className="absolute inset-[30%] grid place-items-center rounded-full border border-paper/25">
        <SolMark aria-hidden="true" className="w-[60%] text-paper" />
      </div>
    </div>
  );
}

export function EnergyHero() {
  const root = useRef<HTMLElement>(null);
  const driver = useRef(createDriver());
  const { introDone } = useIntro();
  const reduced = useReducedMotion();
  const webgl = useWebGL();
  const inView = useInView(root, "0px");
  const motionOK = useRef(false);

  /* ---------- setup: hidden pre-intro state, scroll + pointer drivers ---------- */
  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        motionOK.current = true;
        gsap.set("[data-hero-line]", { yPercent: 110 });
        gsap.set("[data-hero-fade]", { autoAlpha: 0, y: 26 });
        gsap.set("[data-hero-pop]", { autoAlpha: 0, scale: 0.8 });
        gsap.set("[data-hero-ticker]", { yPercent: 100 });

        // Scroll-out: lines drift apart and widen, the chrome core charges up.
        gsap
          .timeline({
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: "bottom top",
              scrub: true,
              onUpdate: (self) => (driver.current.progress = self.progress),
            },
            defaults: { ease: "none" },
          })
          .to("[data-hero-row='0']", { xPercent: -10, "--wdth": 120 }, 0)
          .to("[data-hero-row='1']", { xPercent: 8, "--wdth": 70 }, 0)
          .to("[data-hero-row='2']", { xPercent: -5, "--wdth": 120 }, 0)
          .to("[data-hero-copy]", { yPercent: -25, autoAlpha: 0 }, 0)
          .to("[data-hero-side]", { y: -100, autoAlpha: 0 }, 0);
      });

      const el = root.current!;
      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        driver.current.px = ((e.clientX - r.left) / r.width) * 2 - 1;
        driver.current.py = -(((e.clientY - r.top) / r.height) * 2 - 1);
      };
      el.addEventListener("pointermove", onMove);
      return () => {
        el.removeEventListener("pointermove", onMove);
        mm.revert();
      };
    },
    { scope: root },
  );

  /* ---------- intro, as the preloader curtain lifts ---------- */
  useEffect(() => {
    if (!introDone || !motionOK.current) return;
    const play = contextSafe(async () => {
      await document.fonts.ready;
      const rows = gsap.utils.toArray<HTMLElement>("[data-hero-line]");
      const chars = rows.flatMap((r) => SplitText.create(r, { type: "chars", charsClass: "inline-block" }).chars);
      gsap.set(rows, { yPercent: 0 });

      gsap
        .timeline({ delay: 0.15 })
        .fromTo(
          chars,
          { yPercent: 115, "--wdth": 70 },
          {
            yPercent: 0,
            "--wdth": 100,
            duration: 1.4,
            stagger: 0.03,
            ease: "expo.out",
            // hand width control back to the rows (scroll stretch)
            onComplete: () => chars.forEach((c) => (c as HTMLElement).style.removeProperty("--wdth")),
          },
        )
        .to("[data-hero-fade]", { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.08 }, 0.6)
        .to("[data-hero-pop]", { autoAlpha: 1, scale: 1, duration: 1.2, stagger: 0.1 }, 0.9)
        .to("[data-hero-ticker]", { yPercent: 0, duration: 1.1, ease: "expo.out" }, 1);
    });
    play();
  }, [introDone, contextSafe]);

  // keep ScrollTrigger measurements right once fonts swap in
  useEffect(() => {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }, []);

  const tickerItems = [...hero.ticker, ...hero.ticker, ...hero.ticker];

  return (
    <section
      ref={root}
      data-theme="dark"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] w-full flex-col overflow-hidden bg-night text-paper"
    >
      {/* CSS fallback / loading state under the WebGL canvas */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-[radial-gradient(45%_55%_at_72%_48%,#2a2a2d_0%,transparent_70%),radial-gradient(60%_40%_at_40%_110%,#1d1d20_0%,transparent_70%)] stack:bg-[radial-gradient(70%_40%_at_50%_80%,#2a2a2d_0%,transparent_70%)]"
      />
      {webgl && (
        <div aria-hidden="true" className="absolute inset-0 -z-10 transition-opacity duration-[1.6s] starting:opacity-0">
          <HeroCanvas driver={driver} active={inView} still={reduced} />
        </div>
      )}
      {/* legibility wash behind the copy column */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(11,11,12,0.7)_0%,rgba(11,11,12,0.35)_40%,transparent_65%)] stack:bg-[linear-gradient(180deg,rgba(11,11,12,0.55)_0%,rgba(11,11,12,0.2)_55%,transparent_80%)]" />

      <div className="h-[var(--header-h)] shrink-0" />

      <div className="relative flex flex-1 flex-col justify-center px-gutter pt-6 pb-10">
        <p
          data-hero-fade
          className="mb-[clamp(16px,2.6vh,30px)] flex items-center gap-3 font-grotesk text-[11px] font-medium tracking-[0.28em] text-paper/70 uppercase"
        >
          <span className="h-px w-10 bg-stone" />
          {hero.eyebrow}
        </p>

        <h1 id="hero-title" className="font-poster text-[clamp(56px,min(9.4vw,14.5svh),180px)] stack:text-[clamp(52px,min(17vw,10.5svh),120px)]">
          {hero.lines.map((line, i) => (
            <span key={line} data-hero-row={i} className="relative block w-fit will-change-transform">
              <span className="block overflow-hidden pt-[0.06em] pb-[0.02em]">
                <span data-hero-line className="block">
                  {line}
                </span>
              </span>
              {i === 1 && (
                <span
                  data-hero-fade
                  className="accent-serif absolute top-1/2 left-[calc(100%+0.22em)] -translate-y-1/2 text-[0.42em] leading-none whitespace-nowrap text-mist stack:hidden"
                >
                  {hero.accent}
                </span>
              )}
            </span>
          ))}
        </h1>
        <p data-hero-fade className="accent-serif mt-2 hidden text-[clamp(24px,7vw,40px)] leading-none text-mist stack:block">
          {hero.accent}
        </p>

        {/* ---------- search + copy ---------- */}
        <div data-hero-copy className="mt-[clamp(22px,4vh,48px)] w-full max-w-[min(760px,100%)]">
          <div data-hero-fade>
            <SearchBar tone="dark" size="lg" />
          </div>
          <div data-hero-fade className="mt-[clamp(18px,3vh,30px)] flex flex-wrap items-center gap-x-8 gap-y-4">
            <PulseButton href={hero.primary.href} variant="light">
              {hero.primary.label}
            </PulseButton>
            <p className="max-w-[34ch] font-sans text-[14px] leading-[1.6] text-paper/60 max-sm:hidden">{hero.body}</p>
          </div>
        </div>

        {/* ---------- side rail (wide) ---------- */}
        <div
          data-hero-side
          className="pointer-events-none absolute bottom-[clamp(28px,5vh,56px)] flex flex-col items-end gap-5 max-lg:hidden"
          style={{ right: "var(--gutter)" }}
        >
          <OrbitBadge />
          <Link
            href="/stylist"
            data-hero-pop
            className="pointer-events-auto font-grotesk text-[11px] font-medium tracking-[0.24em] text-paper/75 uppercase underline-offset-[6px] transition-colors hover:text-paper hover:underline"
          >
            {hero.secondary.label}
          </Link>
        </div>
      </div>

      {/* ---------- ticker ---------- */}
      <div className="relative shrink-0 overflow-hidden border-t border-paper/10">
        <div data-hero-ticker className="py-[clamp(12px,1.2vw,16px)] text-paper/70">
          <div className="animate-marquee flex w-max items-center [--marquee-s:48s]">
            {tickerItems.map((t, i) => (
              <span key={i} className="flex items-center font-grotesk text-[11.5px] font-medium tracking-[0.28em] uppercase" aria-hidden={i >= hero.ticker.length}>
                <span className="px-[clamp(20px,2.4vw,40px)]">{t}</span>
                <span className="h-1 w-1 rounded-full bg-stone" />
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
