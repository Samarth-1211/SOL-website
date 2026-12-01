"use client";

import Link from "next/link";
import { getImageProps } from "next/image";
import clsx from "clsx";
import { Fragment, useEffect, useRef, useState, type ImgHTMLAttributes } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";
import { REDUCED_MQ, STACK_MQ } from "@/lib/media";
import { useIntro } from "@/components/providers/IntroProvider";
import { heroCategories, heroQuickLinks, heroSlides } from "@/data/navigation";
import { CategoryIcon } from "@/components/icons/CategoryIcons";
import { LuxeButton } from "@/components/ui/LuxeButton";
import { RollText } from "@/components/ui/RollText";
import { DustMotes } from "./DustMotes";
import showroom from "@/assets/images/hero/showroom.png";
import showroomPortrait from "@/assets/images/hero/showroom-mobile.png";

const ALT =
  "The S.O.L showroom: four mannequins in cream knitwear, cognac trousers and white leather sneakers, posed on stone plinths beneath a glowing amber arch.";

const SLIDE_SECONDS = 5.5;

/* ------------------------------------------------------------------ */
/*  Art-directed picture: portrait art on phones / portrait tablets,   */
/*  landscape art everywhere else. The browser downloads only one.     */
/* ------------------------------------------------------------------ */
type PictureProps = { className?: string; priority?: boolean } & ImgHTMLAttributes<HTMLImageElement> & {
    [key: `data-${string}`]: string | undefined;
  };

function HeroPicture({ className, priority, alt = ALT, ...rest }: PictureProps) {
  const common = { alt, fill: true, quality: 90 } as const;
  const {
    props: { srcSet: wideSet, sizes: wideSizes, ...img },
  } = getImageProps({ ...common, src: showroom, sizes: "(min-width: 1024px) 90vw, 100vw" });
  const {
    props: { srcSet: stackSet },
  } = getImageProps({ ...common, src: showroomPortrait, sizes: "100vw" });

  return (
    <picture>
      <source media={STACK_MQ} srcSet={stackSet} sizes="100vw" />
      <img
        {...img}
        {...rest}
        alt={alt}
        srcSet={wideSet}
        sizes={wideSizes}
        loading="eager"
        fetchPriority={priority ? "high" : "auto"}
        className={className}
      />
    </picture>
  );
}

/** Thin gold rule with a centred diamond. */
function Ornament() {
  return (
    <svg viewBox="0 0 72 10" aria-hidden="true" className="h-[10px] w-[72px] text-gold">
      <path d="M0 5h29M43 5h29" stroke="currentColor" strokeWidth=".8" opacity=".7" />
      <path d="M36 1.2 39.8 5 36 8.8 32.2 5Z" fill="currentColor" />
    </svg>
  );
}

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const motionOK = useRef(false);
  const current = useRef(0);
  const timer = useRef<gsap.core.Tween | null>(null);
  const slider = useRef<{ goTo: (i: number) => void; startTimer: () => void } | null>(null);
  const [slide, setSlide] = useState(0);
  const { introDone } = useIntro();

  /* ---------------------------------------------------------------- */
  /*  Setup: initial states, scroll-out, pointer parallax              */
  /* ---------------------------------------------------------------- */
  const { contextSafe } = useGSAP(
    (_ctx, safe) => {
      /* ---------- Slider (stacked layout): tagline swap + camera move + dot timer ---------- */
      const stackMq = window.matchMedia(STACK_MQ);
      const reduced = () => window.matchMedia(REDUCED_MQ).matches;

      const startTimer = safe!(() => {
        timer.current?.kill();
        const fills = gsap.utils.toArray<HTMLElement>("[data-dot-fill]");
        gsap.set(fills, { scaleX: 0 });
        const active = fills[current.current];
        if (!active) return;
        if (reduced() || !stackMq.matches) {
          gsap.set(active, { scaleX: 1 });
          return;
        }
        timer.current = gsap.fromTo(
          active,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: SLIDE_SECONDS,
            ease: "none",
            onComplete: () => goTo((current.current + 1) % heroSlides.length),
          },
        );
      });

      const goTo = safe!((next: number) => {
        const prev = current.current;
        if (next === prev) return;
        current.current = next;
        setSlide(next);

        const all = gsap.utils.toArray<HTMLElement>("[data-slide-line]");
        const dir = next > prev || (prev === heroSlides.length - 1 && next === 0) ? 1 : -1;

        if (reduced()) {
          gsap.set(all, { yPercent: 135 });
          gsap.set(all[next], { yPercent: 0 });
        } else {
          gsap.to(all[prev], { yPercent: -135 * dir, duration: 0.85, ease: "power3.inOut" });
          gsap.fromTo(all[next], { yPercent: 135 * dir }, { yPercent: 0, duration: 1.15, ease: "luxe", delay: 0.28 });
          if (stackMq.matches) {
            gsap.to("[data-hero-cam]", { ...heroSlides[next].cam, duration: 2.8, ease: "silk" });
          }
        }
        startTimer();
      });

      slider.current = { goTo, startTimer };

      // Touch swipe on the stacked hero.
      const content = root.current?.querySelector<HTMLElement>("[data-hero-content]");
      let x0 = 0;
      let y0 = 0;
      const down = (e: PointerEvent) => {
        x0 = e.clientX;
        y0 = e.clientY;
      };
      const up = (e: PointerEvent) => {
        const dx = e.clientX - x0;
        const dy = e.clientY - y0;
        if (!stackMq.matches || Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy)) return;
        const n = heroSlides.length;
        goTo((current.current + (dx < 0 ? 1 : n - 1)) % n);
      };
      content?.addEventListener("pointerdown", down);
      content?.addEventListener("pointerup", up);

      // Rotating across the layout boundary resets the camera and timer.
      const onLayoutChange = () => {
        if (!stackMq.matches) gsap.set("[data-hero-cam]", { scale: 1, xPercent: 0, yPercent: 0 });
        startTimer();
      };
      stackMq.addEventListener("change", onLayoutChange);

      // Slider lines: park every line but the first below its mask.
      const lines = gsap.utils.toArray<HTMLElement>("[data-slide-line]");
      gsap.set(lines.slice(1), { opacity: 1, yPercent: 135 });

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        motionOK.current = true;

        // Pre-intro state (hidden under the preloader curtain)
        gsap.set("[data-hero-shade]", { opacity: 1 });
        gsap.set("[data-hero-bloom]", { opacity: 0 });
        gsap.set("[data-hero-zoom]", { scale: 1.14 });
        gsap.set("[data-hero-slats]", { scaleY: 0, transformOrigin: "50% 100%" });
        gsap.set("[data-hero-line]", { yPercent: 115 });
        gsap.set(lines[0], { yPercent: 135 });
        gsap.set("[data-hero-rule]", { scaleX: 0, transformOrigin: "0% 50%" });
        gsap.set("[data-hero-desc]", { autoAlpha: 0 });
        gsap.set("[data-hero-cta], [data-hero-cat], [data-hero-fade]", { autoAlpha: 0, y: 22 });
        gsap.set("[data-hero-cat-div]", { scaleY: 0 });

        // Scroll-out: image sinks, copy lifts and fades — a slow exhale.
        gsap
          .timeline({
            scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
            defaults: { ease: "none" },
          })
          .to("[data-hero-media]", { yPercent: 16 }, 0)
          .to("[data-hero-content]", { yPercent: -22, opacity: 0 }, 0)
          .to("[data-hero-cats], [data-hero-dots]", { y: 50, opacity: 0 }, 0)
          .to("[data-hero-dim]", { opacity: 0.75 }, 0);

        // Pointer parallax + warm "torch" that follows the cursor (mouse only).
        if (!window.matchMedia("(pointer: fine)").matches || !root.current) return;
        const el = root.current;
        const mediaX = gsap.quickTo("[data-hero-parallax]", "x", { duration: 1.6, ease: "power3.out" });
        const mediaY = gsap.quickTo("[data-hero-parallax]", "y", { duration: 1.6, ease: "power3.out" });
        const copyX = gsap.quickTo("[data-hero-copy]", "x", { duration: 1.8, ease: "power3.out" });
        const spot = { x: 0.6, y: 0.4 };
        const spotEl = el.querySelector<HTMLElement>("[data-hero-spot]");
        const paint = () => {
          spotEl?.style.setProperty("--sx", `${spot.x * 100}%`);
          spotEl?.style.setProperty("--sy", `${spot.y * 100}%`);
        };
        const spotX = gsap.quickTo(spot, "x", { duration: 1.2, ease: "power3.out", onUpdate: paint });
        const spotY = gsap.quickTo(spot, "y", { duration: 1.2, ease: "power3.out", onUpdate: paint });

        const onMove = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          const nx = (e.clientX - r.left) / r.width;
          const ny = (e.clientY - r.top) / r.height;
          mediaX((nx - 0.5) * -26);
          mediaY((ny - 0.5) * -16);
          copyX((nx - 0.5) * 8);
          spotX(nx);
          spotY(ny);
        };
        el.addEventListener("pointermove", onMove);
        return () => el.removeEventListener("pointermove", onMove);
      });

      // Pause the slider while the hero is off-screen.
      const st = ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom top",
        onLeave: () => timer.current?.pause(),
        onEnterBack: () => timer.current?.resume(),
      });

      return () => {
        st.kill();
        mm.revert();
        timer.current?.kill();
        content?.removeEventListener("pointerdown", down);
        content?.removeEventListener("pointerup", up);
        stackMq.removeEventListener("change", onLayoutChange);
      };
    },
    { scope: root },
  );

  /* ---------------------------------------------------------------- */
  /*  Intro: "lights on" — plays as the preloader curtain lifts         */
  /* ---------------------------------------------------------------- */
  useEffect(() => {
    if (!introDone) return;
    if (!motionOK.current) {
      slider.current?.startTimer();
      return;
    }

    const play = contextSafe(async () => {
      await document.fonts.ready;
      const desc = root.current?.querySelector<HTMLElement>("[data-hero-desc]");
      // only split when visible (wide layout) — display:none text can't be measured
      const split = desc?.offsetParent ? SplitText.create(desc, { type: "lines", mask: "lines" }) : null;
      gsap.set("[data-hero-desc]", { autoAlpha: 1 });
      const firstLine = root.current?.querySelector("[data-slide-line]");

      gsap
        .timeline({
          onComplete: () => {
            split?.revert(); // let text reflow naturally on resize
            gsap.to("[data-hero-bloom]", {
              opacity: 0.22,
              duration: 3.4,
              ease: "sine.inOut",
              yoyo: true,
              repeat: -1,
            });
            slider.current?.startTimer();
          },
        })
        // lights come up from darkness while the camera settles
        .to("[data-hero-shade]", { opacity: 0, duration: 2.4, ease: "power2.inOut" }, 0)
        .to("[data-hero-zoom]", { scale: 1, duration: 3, ease: "expo.out" }, 0)
        // the arch + shelf LEDs strike like neon
        .to(
          "[data-hero-bloom]",
          { keyframes: { opacity: [0, 0.6, 0.08, 0.7, 0.18, 0.34], easeEach: "none" }, duration: 1.1 },
          0.45,
        )
        .to("[data-hero-slats]", { scaleY: 1, duration: 1.8, ease: "expo.out" }, 0.3)
        // typography
        .to("[data-hero-fade]", { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.12 }, 0.5)
        .to(["[data-hero-line]", firstLine], { yPercent: 0, duration: 1.4, stagger: 0.13 }, 0.55)
        .to("[data-hero-rule]", { scaleX: 1, duration: 1.2, ease: "expo.inOut" }, 0.95)
        .from(split?.lines ?? [], { yPercent: 105, duration: 1.15, stagger: 0.08 }, 1.05)
        .to("[data-hero-cta]", { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.1 }, 1.25)
        // category rail
        .to("[data-hero-cat]", { autoAlpha: 1, y: 0, duration: 1, stagger: 0.06 }, 1.35)
        .to("[data-hero-cat-div]", { scaleY: 1, duration: 0.9, stagger: 0.06, ease: "expo.out" }, 1.5);
    });

    play();
  }, [introDone, contextSafe]);

  return (
    <section
      ref={root}
      aria-labelledby="hero-title"
      className="relative isolate h-[100svh] min-h-[600px] w-full overflow-hidden bg-espresso"
    >
      {/* ---------- Showroom wall (fills around the framed photograph) ---------- */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-30 bg-[radial-gradient(120%_90%_at_70%_40%,#2a1c13_0%,#1a110c_45%,#0d0806_100%)] stack:bg-[radial-gradient(120%_70%_at_50%_70%,#2a1c13_0%,#1a110c_50%,#0d0806_100%)]"
      />

      {/* ---------- Lit wall slats, far left (the portrait art has its own) ---------- */}
      <div
        data-hero-slats
        aria-hidden="true"
        className="pointer-events-none absolute top-[9%] bottom-[20%] left-0 -z-10 hidden w-[clamp(34px,4.6vw,90px)] wide:block"
      >
        <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,#2c1e15_0_2px,#100a07_2px_11px)]" />
        <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,rgba(255,176,104,0.95)_0_1.5px,transparent_1.5px_11px)] [mask-image:linear-gradient(to_top,#000_0%,#000_14%,transparent_70%)]" />
        <div className="absolute -inset-x-8 bottom-[-10%] h-2/3 bg-[radial-gradient(ellipse_at_35%_100%,rgba(255,150,70,0.4),transparent_65%)] blur-2xl" />
      </div>

      {/* ---------- Photograph ---------- */}
      <div data-hero-media className="hero-media absolute inset-0 -z-20">
        <div data-hero-parallax className="absolute -inset-[1.5%]">
          <div data-hero-cam className="absolute inset-0 will-change-transform">
            <div data-hero-zoom className="absolute inset-0 will-change-transform">
              <HeroPicture priority className="object-cover object-[64%_50%] stack:object-center" />
              {/* Bloom pass: isolates the hot highlights (arch, LEDs) and screens them back on. */}
              <HeroPicture
                data-hero-bloom=""
                alt=""
                aria-hidden="true"
                className="object-cover object-[64%_50%] opacity-30 mix-blend-screen [filter:brightness(0.72)_contrast(3.6)_saturate(1.5)_blur(14px)] stack:object-center"
              />
            </div>
          </div>
        </div>
        <DustMotes />
      </div>

      {/* ---------- Grade & legibility ---------- */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        {/* wide: left wash for the copy column */}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(13,8,6,0.94)_0%,rgba(13,8,6,0.78)_20%,rgba(13,8,6,0.3)_38%,transparent_54%)] max-lg:bg-[linear-gradient(90deg,rgba(13,8,6,0.88)_0%,rgba(13,8,6,0.5)_50%,transparent_80%)] stack:hidden" />
        {/* stack: copy sits on the dark upper wall — deepen it a touch */}
        <div className="absolute inset-0 hidden bg-[linear-gradient(180deg,rgba(11,7,5,0.82)_0%,rgba(11,7,5,0.55)_30%,rgba(11,7,5,0.15)_44%,transparent_54%)] stack:block" />
        {/* floor */}
        <div className="absolute inset-x-0 bottom-0 h-[34%] bg-[linear-gradient(0deg,rgba(11,7,5,0.96)_0%,rgba(11,7,5,0.7)_38%,transparent_100%)] stack:h-[22%] stack:bg-[linear-gradient(0deg,rgba(11,7,5,0.9)_0%,rgba(11,7,5,0.4)_45%,transparent_100%)]" />
        {/* ceiling for the nav */}
        <div className="absolute inset-x-0 top-0 h-[22%] bg-[linear-gradient(180deg,rgba(11,7,5,0.75)_0%,transparent_100%)]" />
        {/* lens vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(130%_100%_at_62%_42%,transparent_45%,rgba(8,5,3,0.6)_100%)] stack:bg-[radial-gradient(140%_90%_at_50%_55%,transparent_50%,rgba(8,5,3,0.55)_100%)]" />
        {/* cursor torch */}
        <div
          data-hero-spot
          className="absolute inset-0 bg-[radial-gradient(38vmax_38vmax_at_var(--sx)_var(--sy),rgba(255,190,120,0.55),transparent_70%)] opacity-70 mix-blend-soft-light [--sx:60%] [--sy:40%] stack:hidden"
        />
        {/* "lights off" layer for the intro, and dim layer for scroll-out */}
        <div data-hero-shade className="absolute inset-0 bg-ink opacity-0" />
        <div data-hero-dim className="absolute inset-0 bg-ink opacity-0" />
      </div>

      {/* ---------- Content ---------- */}
      <div className="relative z-10 flex h-full flex-col">
        <div className="h-[var(--header-h)] shrink-0" />

        <div
          data-hero-content
          className="flex flex-1 flex-col px-gutter wide:justify-center wide:pb-[11vh] stack:touch-pan-y stack:items-center stack:pt-[clamp(10px,2.6svh,48px)] stack:text-center"
        >
          <div
            data-hero-copy
            className="wide:max-w-[min(600px,100%)] lg:wide:max-w-[42vw] stack:flex stack:flex-col stack:items-center"
          >
            {/* stack: eyebrow */}
            <p
              data-hero-fade
              className="mb-[clamp(10px,2.4svh,26px)] hidden items-center gap-[clamp(12px,3.5vw,22px)] font-sans text-[clamp(10.5px,min(3vw,1.55svh),14px)] font-medium tracking-[0.34em] text-cream/85 uppercase stack:flex"
            >
              <span aria-hidden="true" className="h-px w-[clamp(28px,11vw,80px)] bg-gradient-to-r from-transparent to-gold/80" />
              Men&rsquo;s Fashion
              <span aria-hidden="true" className="h-px w-[clamp(28px,11vw,80px)] bg-gradient-to-l from-transparent to-gold/80" />
            </p>

            <h1
              id="hero-title"
              className="font-display text-[clamp(40px,3.7vw,78px)] leading-[1.04] font-[440] tracking-[-0.018em] text-cream lg:wide:whitespace-nowrap stack:text-[clamp(28px,min(8.8vw,4.7svh),60px)] stack:leading-[1.08]"
            >
              <span className="block overflow-hidden pb-[0.06em]">
                <span data-hero-line className="block">
                  More Than Fashion.
                </span>
              </span>

              {/* wide: the static line from the desktop art direction */}
              <span className="-mt-[0.06em] block overflow-hidden pr-[0.12em] pb-[0.16em] stack:hidden">
                <span data-hero-line className="text-gilded block font-[400] italic">
                  Your Styling Partner.
                </span>
              </span>

              {/* stack: rotating line, driven by the dots */}
              <span className="-mt-[0.04em] hidden overflow-hidden pr-[0.1em] pb-[0.18em] stack:grid">
                <span className="sr-only">{heroSlides[0].line}</span>
                {heroSlides.map((s, i) => (
                  <span
                    key={s.line}
                    data-slide-line
                    aria-hidden="true"
                    className={clsx(
                      "text-gilded col-start-1 row-start-1 block font-[400] whitespace-nowrap italic",
                      i > 0 && "opacity-0",
                    )}
                  >
                    {s.line}
                  </span>
                ))}
              </span>
            </h1>

            {/* wide: hairline · stack: ornament */}
            <span
              data-hero-rule
              aria-hidden="true"
              className="mt-[clamp(20px,3.4vh,40px)] block h-px w-16 bg-cream/70 stack:hidden"
            />
            <div data-hero-fade className="mt-[clamp(2px,0.6svh,8px)] hidden stack:block">
              <Ornament />
            </div>

            {/* wide: description */}
            <p
              data-hero-desc
              className="mt-[clamp(18px,3vh,32px)] max-w-[24em] font-sans text-[clamp(14.5px,1.04vw,18px)] leading-[1.62] text-cream/85 stack:hidden"
            >
              Curated menswear, footwear, and accessories for every part of your lifestyle — from
              everyday essentials to refined modern looks.
            </p>

            {/* stack: quick category links */}
            <nav
              data-hero-fade
              aria-label="Popular categories"
              className="mt-[clamp(8px,1.8svh,22px)] hidden stack:block"
            >
              <ul className="flex flex-wrap items-center justify-center gap-y-1 font-sans text-[clamp(10px,min(2.85vw,1.5svh),14px)] font-medium tracking-[0.2em] text-cream/85 uppercase">
                {heroQuickLinks.map((l, i) => (
                  <li key={l.href} className="flex items-center">
                    {i > 0 && (
                      <span aria-hidden="true" className="mx-[clamp(8px,2.6vw,18px)] text-cream/35">
                        |
                      </span>
                    )}
                    <Link href={l.href} className="group py-1.5 transition-colors duration-500 hover:text-gold-soft">
                      <RollText>{l.label}</RollText>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* wide: two CTAs */}
            <div className="mt-[clamp(26px,4.4vh,50px)] flex flex-col gap-[clamp(12px,2.2vh,22px)] stack:hidden">
              <div data-hero-cta>
                <LuxeButton href="/stylist">Discover Your Style</LuxeButton>
              </div>
              <div data-hero-cta>
                <LuxeButton href="/collections" variant="outline">
                  Explore Collections
                </LuxeButton>
              </div>
            </div>

            {/* stack: single CTA */}
            <div data-hero-fade className="mt-[clamp(14px,2.8svh,36px)] hidden stack:block">
              <LuxeButton href="/shop/new-in" variant="outline" size="compact" className="bg-ink/20 backdrop-blur-[2px]">
                Shop Now
              </LuxeButton>
            </div>
          </div>
        </div>

        {/* ---------- wide: category rail ---------- */}
        <nav data-hero-cats aria-label="Shop by category" className="shrink-0 pb-[clamp(10px,3.2vh,40px)] stack:hidden">
          <ul className="flex items-center gap-6 overflow-x-auto px-gutter [scroll-padding-inline:var(--gutter)] [scrollbar-width:none] max-lg:snap-x max-lg:snap-mandatory lg:justify-between lg:gap-0 [&::-webkit-scrollbar]:hidden">
            {heroCategories.map((c, i) => (
              <Fragment key={c.href}>
                {i > 0 && (
                  <li aria-hidden="true" className="shrink-0">
                    <span data-hero-cat-div className="block h-[clamp(30px,3vw,48px)] w-px bg-cream/15" />
                  </li>
                )}
                <li data-hero-cat className="shrink-0 snap-start">
                  <Link
                    href={c.href}
                    className="group flex items-center gap-[clamp(10px,1.1vw,20px)] py-3 text-cream/90 transition-colors duration-500 hover:text-gold-soft"
                  >
                    <CategoryIcon
                      name={c.icon}
                      className="h-[clamp(30px,2.45vw,44px)] w-[clamp(30px,2.45vw,44px)] text-sand transition-[transform,color] duration-700 ease-luxe group-hover:-translate-y-1 group-hover:text-gold-soft"
                    />
                    <span className="font-sans text-[clamp(11px,0.9vw,15.5px)] font-medium tracking-[0.18em] uppercase">
                      <RollText>{c.label}</RollText>
                    </span>
                  </Link>
                </li>
              </Fragment>
            ))}
          </ul>
        </nav>

        {/* ---------- stack: slide dots (gold pill fills as the slide plays) ---------- */}
        <div data-hero-dots className="hidden shrink-0 justify-center pb-[clamp(16px,calc(19svh_-_100px),110px)] stack:flex">
          <div data-hero-fade className="flex items-center gap-2.5" role="group" aria-label="Hero taglines">
            {heroSlides.map((s, i) => (
              <button
                key={s.line}
                type="button"
                onClick={() => slider.current?.goTo(i)}
                aria-label={`Show tagline ${i + 1} of ${heroSlides.length}: ${s.line}`}
                aria-current={slide === i}
                className="group relative grid h-6 place-items-center"
              >
                <span
                  className={clsx(
                    "relative block h-[7px] overflow-hidden rounded-full transition-[width,background-color] duration-700 ease-luxe",
                    slide === i ? "w-7 bg-cream/25" : "w-[7px] bg-cream/40 group-hover:bg-cream/70",
                  )}
                >
                  <span data-dot-fill className="absolute inset-0 origin-left scale-x-0 rounded-full bg-gold-soft" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
