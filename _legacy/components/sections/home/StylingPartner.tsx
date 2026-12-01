"use client";

import Image from "next/image";
import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { vibes } from "@/data/home";
import { ProductArt } from "@/components/ui/ProductArt";
import { PulseButton } from "@/components/ui/PulseButton";
import showroom from "@/assets/images/hero/showroom.png";

export function StylingPartner() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const vibe = vibes[active];

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-sp-reveal]", {
          y: 60,
          opacity: 0,
          duration: 1.1,
          stagger: 0.08,
          scrollTrigger: { trigger: root.current, start: "top 72%" },
        });
        gsap.fromTo(
          "[data-sp-photo]",
          { clipPath: "inset(18% 12% 18% 12% round 4px)", scale: 1.25 },
          {
            clipPath: "inset(0% 0% 0% 0% round 4px)",
            scale: 1,
            ease: "none",
            scrollTrigger: { trigger: "[data-sp-photo-wrap]", start: "top 90%", end: "center 55%", scrub: true },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // outfit cards deal in like a hand of cards whenever the vibe changes
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    contextSafe(() => {
      gsap.fromTo(
        "[data-fit-card]",
        { y: 80, rotate: (i) => (i - 1) * 10, opacity: 0, scale: 0.85 },
        { y: 0, rotate: 0, opacity: 1, scale: 1, duration: 0.9, stagger: 0.08, ease: "back.out(1.6)" },
      );
    })();
  }, [active, contextSafe]);

  return (
    <section ref={root} data-theme="dark" aria-labelledby="sp-title" className="relative overflow-hidden bg-night px-gutter text-paper py-[clamp(90px,14vh,180px)]">
      <div className="grid gap-[clamp(40px,5vw,96px)] lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        {/* -------- left: vibe picker -------- */}
        <div>
          <p data-sp-reveal className="font-grotesk text-[11px] font-medium tracking-[0.24em] uppercase">
            <span className="text-stone">06</span>&nbsp;&nbsp;&nbsp;Your styling partner
          </p>
          <h2 data-sp-reveal id="sp-title" className="mt-5 font-poster text-[clamp(48px,5.8vw,108px)]">
            Find your <span className="accent-serif text-stone">style.</span>
          </h2>
          <p data-sp-reveal className="mt-5 max-w-[40ch] font-sans text-[clamp(15px,1.02vw,17px)] leading-[1.7] text-paper/60">
            Choose a mood and we&rsquo;ll build the look. Want a human? Our stylists put together full looks for you — in store or online.
          </p>

          <div data-sp-reveal role="radiogroup" aria-label="Choose a vibe" className="mt-8 flex flex-wrap gap-2.5">
            {vibes.map((v, i) => (
              <button
                key={v.id}
                type="button"
                role="radio"
                aria-checked={active === i}
                onClick={() => setActive(i)}
                className={clsx(
                  "border px-5 py-3 font-grotesk text-[11.5px] font-medium tracking-[0.2em] uppercase transition-[background-color,color,border-color] duration-500 ease-luxe",
                  active === i
                    ? "border-paper bg-paper text-night"
                    : "border-paper/20 text-paper/75 hover:border-paper/60 hover:text-paper",
                )}
              >
                {v.label}
              </button>
            ))}
          </div>

          {/* the fit */}
          <div data-sp-reveal className="mt-10">
            <p className="font-grotesk text-[11px] font-medium tracking-[0.22em] text-paper/45 uppercase" aria-live="polite">
              The fit — {vibe.note}
            </p>
            <ul className="mt-5 grid grid-cols-3 gap-3 sm:gap-5" key={vibe.id}>
              {vibe.fit.map((item, i) => (
                <li key={item.name} style={{ rotate: `${(i - 1) * 4}deg` }}>
                  <div data-fit-card className="group overflow-hidden rounded-[4px] bg-night-2 ring-1 ring-paper/10">
                    <ProductArt icon={item.icon} swatch={vibe.swatch} alt={item.name} className="aspect-square" sizes="20vw" />
                    <p className="px-3 py-3 font-sans text-[clamp(11.5px,0.85vw,13.5px)] leading-snug font-medium text-paper/85">
                      {item.name}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* -------- right: stylist / showroom card -------- */}
        <div data-sp-photo-wrap className="relative">
          <div data-sp-photo className="relative aspect-[4/5] overflow-hidden rounded-[4px] will-change-transform max-lg:aspect-[4/3]">
            <Image
              src={showroom}
              alt="The S.O.L showroom: mannequins styled in knitwear and sneakers under a glowing arch."
              fill
              sizes="(min-width: 1024px) 45vw, 90vw"
              className="object-cover object-[64%_50%] grayscale-[0.85] contrast-[1.05]"
            />
            {/* desaturated grade + floor fade so the photo sits in the mono palette */}
            <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(0deg,rgba(11,11,12,0.9),transparent_60%)]" />
          </div>

          <div className="absolute inset-x-[clamp(16px,2vw,32px)] bottom-[clamp(16px,2vw,32px)] text-paper">
            <p className="font-grotesk text-[11px] font-medium tracking-[0.24em] text-stone uppercase">Stylist on call</p>
            <p className="mt-3 max-w-[18ch] font-poster text-[clamp(30px,2.8vw,52px)]">Book a private <span className="accent-serif text-stone">styling session.</span></p>
            <div className="mt-5 flex flex-wrap gap-3">
              <PulseButton href="/stylist" variant="light">Book a session</PulseButton>
              <PulseButton href="/stores" variant="ghost-light">
                Visit the showroom
              </PulseButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
