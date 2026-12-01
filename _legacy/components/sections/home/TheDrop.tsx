"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { drop } from "@/data/home";
import { ProductCard } from "@/components/ui/ProductCard";
import { PulseButton } from "@/components/ui/PulseButton";
import { ArrowUpRightIcon } from "@/components/icons/UiIcons";

export function TheDrop() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Desktop: pin the section and drive the rail sideways with scroll.
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const el = track.current!;
        const distance = () => Math.max(0, el.scrollWidth - window.innerWidth);
        const skewTo = gsap.quickTo("[data-drop-card]", "skewX", { duration: 0.7, ease: "power3.out" });

        gsap.to(el, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              skewTo(gsap.utils.clamp(-6, 6, self.getVelocity() / -350));
              gsap.set(bar.current, { scaleX: self.progress });
            },
          },
        });
        const settle = () => skewTo(0);
        ScrollTrigger.addEventListener("scrollEnd", settle);

        // giant background word drifts the opposite way
        gsap.to("[data-drop-ghost]", {
          xPercent: 18,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: () => `+=${distance()}`, scrub: true },
        });
        return () => ScrollTrigger.removeEventListener("scrollEnd", settle);
      });

      // Everyone with motion: cards rise in as the section arrives.
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-drop-card]", {
          y: 120,
          opacity: 0,
          duration: 1.2,
          stagger: 0.08,
          scrollTrigger: { trigger: root.current, start: "top 70%" },
        });
        gsap.from("[data-drop-title] > span > span", {
          yPercent: 110,
          duration: 1.1,
          stagger: 0.08,
          ease: "expo.out",
          scrollTrigger: { trigger: root.current, start: "top 75%" },
        });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      data-theme="light"
      aria-labelledby="drop-title"
      className="relative overflow-hidden bg-paper-2 lg:flex lg:h-[100svh] lg:flex-col lg:justify-center"
    >
      {/* ghost word */}
      <p
        data-drop-ghost
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -left-[6vw] -translate-y-1/2 font-poster text-[30vw] whitespace-nowrap text-night/[0.035] select-none"
      >
        Drop 01 — Drop 01
      </p>

      <div
        ref={track}
        className="relative flex gap-[clamp(18px,2vw,36px)] px-gutter pt-[calc(var(--header-h)+40px)] pb-14 will-change-transform max-lg:snap-x max-lg:snap-mandatory max-lg:overflow-x-auto max-lg:[scroll-padding-inline:var(--gutter)] max-lg:[scrollbar-width:none] lg:w-max lg:items-center lg:py-0"
      >
        {/* intro panel */}
        <div className="flex w-[min(86vw,460px)] shrink-0 snap-start flex-col justify-center lg:w-[clamp(340px,30vw,520px)] lg:pr-[2vw]">
          <p className="font-grotesk text-[11px] font-medium tracking-[0.24em] text-night uppercase">
            <span className="text-stone">02</span>&nbsp;&nbsp;&nbsp;New In
          </p>
          <h2 id="drop-title" data-drop-title className="mt-5 font-poster text-[clamp(56px,6.6vw,124px)] text-night">
            <span className="block overflow-hidden pt-[0.05em]">
              <span className="block">The</span>
            </span>
            <span className="flex items-start gap-3 overflow-hidden pt-[0.05em]">
              <span className="accent-serif block text-stone">drop</span>
              <span className="mt-[0.2em] block border border-night/30 px-2 py-0.5 font-grotesk text-[0.13em] font-medium tracking-[0.2em] text-night">01</span>
            </span>
          </h2>
          <p className="mt-6 max-w-[30ch] font-sans text-[clamp(15px,1.02vw,17px)] leading-[1.7] text-ash">
            Eight pieces, made in limited runs. Considered fabrics, clean lines — when they&rsquo;re gone, they&rsquo;re gone.
          </p>
          <div className="mt-8">
            <PulseButton href="/shop/new-in" variant="solid">
              Shop all new in
            </PulseButton>
          </div>
        </div>

        {drop.map((p, i) => (
          <div key={p.id} data-drop-card className="w-[min(78vw,360px)] shrink-0 snap-start lg:w-[clamp(300px,24vw,420px)]">
            <ProductCard product={p} index={i} />
          </div>
        ))}

        {/* outro card */}
        <div data-drop-card className="w-[min(78vw,360px)] shrink-0 snap-start lg:w-[clamp(300px,24vw,420px)]">
          <Link
            href="/shop/new-in"
            data-cursor="View all"
            className="group relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-[4px] bg-night p-7 text-paper"
          >
            <ArrowUpRightIcon className="h-10 w-10 self-end transition-transform duration-700 ease-luxe group-hover:rotate-45" />
            <span className="font-poster text-[clamp(40px,3.6vw,64px)]">
              View the
              <br />
              <span className="accent-serif text-stone">full edit</span>
            </span>
          </Link>
        </div>
        <div className="w-[calc(var(--gutter)-clamp(18px,2vw,36px))] shrink-0 lg:hidden" aria-hidden="true" />
      </div>

      {/* progress (desktop) */}
      <div aria-hidden="true" className="absolute inset-x-[var(--gutter)] bottom-[clamp(24px,5vh,48px)] hidden h-px bg-night/10 lg:block">
        <div ref={bar} className="h-full origin-left scale-x-0 bg-night" />
      </div>
    </section>
  );
}
