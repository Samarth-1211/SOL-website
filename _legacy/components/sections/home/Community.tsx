"use client";

import { useRef } from "react";
import { Draggable, gsap, useGSAP } from "@/lib/gsap";
import { community, socialTag } from "@/data/home";
import { ProductArt } from "@/components/ui/ProductArt";
import { PulseButton } from "@/components/ui/PulseButton";

/** 12 cards round the ring (the feed repeats) so the front arc reads full. */
const N = 12;
const STEP = 360 / N;
const ring12 = Array.from({ length: N }, (_, i) => community[i % community.length]);

/**
 * A 3D ring of looks. Scrolling turns it; grabbing it lets you fling it.
 */
export function Community() {
  const root = useRef<HTMLElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const proxy = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const turn = { scroll: 0, drag: 0 };
      const setY = gsap.quickSetter(ring.current, "rotationY", "deg");
      const render = () => setY(turn.scroll + turn.drag);

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.to(turn, {
          scroll: -180,
          ease: "none",
          onUpdate: render,
          scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 0.8 },
        });
        gsap.from("[data-com-title] > *", {
          yPercent: 100,
          opacity: 0,
          duration: 1.1,
          stagger: 0.1,
          scrollTrigger: { trigger: root.current, start: "top 70%" },
        });
      });

      let last = 0;
      const drag = Draggable.create(proxy.current, {
        type: "x",
        trigger: "[data-com-stage]",
        inertia: true,
        onPress() {
          last = this.x;
        },
        onDrag() {
          turn.drag += (this.x - last) * 0.25;
          last = this.x;
          render();
        },
        onThrowUpdate() {
          turn.drag += (this.x - last) * 0.25;
          last = this.x;
          render();
        },
      });

      return () => {
        drag.forEach((d) => d.kill());
        mm.revert();
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} data-theme="light" aria-labelledby="com-title" className="relative overflow-hidden bg-paper py-[clamp(90px,14vh,180px)]">
      <div data-com-title className="relative z-10 px-gutter text-center">
        <p className="font-grotesk text-[11px] font-medium tracking-[0.24em] text-night uppercase">
          <span className="text-stone">07</span>&nbsp;&nbsp;&nbsp;The community
        </p>
        <h2 id="com-title" className="mt-5 font-poster text-[clamp(40px,6.4vw,120px)] text-night">
          Worn with <span className="accent-serif text-stone">intent</span>
        </h2>
        <p className="mx-auto mt-5 max-w-[44ch] font-sans text-[clamp(15px,1.02vw,17px)] leading-[1.7] text-ash">
          The real lookbook is the one you make. Share your look with {socialTag} to be featured.
        </p>
      </div>

      {/* 3D stage */}
      <div
        data-com-stage
        data-cursor="Drag"
        className="relative mx-auto mt-[clamp(20px,4vh,48px)] h-[clamp(360px,52vh,560px)] cursor-grab touch-pan-y select-none [perspective:1500px] active:cursor-grabbing [--w:clamp(150px,15vw,250px)]"
      >
        <div ref={proxy} aria-hidden="true" className="pointer-events-none absolute h-px w-px opacity-0" />
        <div className="absolute inset-0 [transform-style:preserve-3d] [transform:translateZ(calc(var(--w)*-2.1))_rotateX(-5deg)]">
          <div ref={ring} className="absolute top-1/2 left-1/2 [transform-style:preserve-3d]">
            {ring12.map((c, i) => (
              <figure
                key={i}
                className="absolute top-0 left-0 -mt-[calc(var(--w)*0.625+22px)] -ml-[calc(var(--w)/2)] w-[var(--w)] overflow-hidden rounded-[4px] bg-white shadow-[0_30px_60px_-30px_rgba(0,0,0,0.45)] [backface-visibility:hidden]"
                style={{
                  transform: `rotateY(${i * STEP}deg) translateZ(calc(var(--w) / (2 * tan(${STEP / 2}deg)) * 1.12))`,
                }}
              >
                <ProductArt icon={c.icon} swatch={c.swatch} alt={c.caption} className="aspect-[4/5]" sizes="20vw" />
                <figcaption className="flex items-center justify-between gap-2 px-3.5 py-3">
                  <span className="truncate font-sans text-[12px] font-semibold text-night">{c.handle}</span>
                  <span className="truncate font-sans text-[11px] font-medium text-night/55">{c.caption}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>

      <div className="relative z-10 mt-[clamp(20px,4vh,40px)] flex justify-center px-gutter">
        <PulseButton href="https://instagram.com" variant="ghost">
          Follow the movement
        </PulseButton>
      </div>
    </section>
  );
}
