"use client";

import { Fragment, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { manifesto } from "@/data/home";

/** Split "*marked*" phrases out of the manifesto string. */
function parts(text: string) {
  return text.split("*").map((chunk, i) => ({ chunk, hot: i % 2 === 1 }));
}

export function Manifesto() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // words resolve from ghost to ink as the paragraph scrolls through
        gsap.fromTo(
          "[data-word]",
          { opacity: 0.14 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.1,
            scrollTrigger: { trigger: "[data-manifesto-text]", start: "top 78%", end: "bottom 55%", scrub: 0.6 },
          },
        );
        gsap.from("[data-manifesto-kicker] > *", {
          yPercent: 100,
          opacity: 0,
          duration: 1,
          stagger: 0.08,
          scrollTrigger: { trigger: root.current, start: "top 80%" },
        });
        gsap.fromTo(
          "[data-manifesto-rule]",
          { scaleX: 0 },
          { scaleX: 1, duration: 1.6, ease: "expo.inOut", scrollTrigger: { trigger: root.current, start: "top 80%" } },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      data-theme="light"
      aria-labelledby="manifesto-title"
      className="relative overflow-hidden bg-paper px-gutter py-[clamp(110px,20vh,260px)]"
    >
      <div data-manifesto-kicker className="mb-[clamp(32px,6vh,72px)] flex items-center gap-5 overflow-hidden">
        <span className="block font-grotesk text-[11px] font-medium tracking-[0.24em] text-stone uppercase">01</span>
        <h2 id="manifesto-title" className="block font-grotesk text-[11px] font-medium tracking-[0.24em] text-night uppercase">
          {manifesto.kicker}
        </h2>
        <span data-manifesto-rule className="block h-px flex-1 origin-left bg-night/15" />
      </div>

      <p
        data-manifesto-text
        className="max-w-[22ch] font-grotesk text-[clamp(34px,5vw,96px)] leading-[1.02] font-[560] tracking-[-0.03em] [word-spacing:0.06em] text-night max-md:max-w-none"
      >
        {parts(manifesto.text).map(({ chunk, hot }, i) =>
          hot ? (
            <span key={i} data-word className="accent-serif box-decoration-clone pr-[0.08em] text-stone">
              {chunk}
            </span>
          ) : (
            <Fragment key={i}>
              {chunk.split(/(\s+)/).map((w, j) =>
                /^\s+$/.test(w) || !w ? (
                  w
                ) : (
                  <span key={j} data-word>
                    {w}
                  </span>
                ),
              )}
            </Fragment>
          ),
        )}
      </p>

      <p className="mt-[clamp(40px,7vh,80px)] ml-auto max-w-[36ch] font-sans text-[15px] leading-[1.7] text-ash md:mr-[8vw]">
        S.O.L — Soul of Lifestyle. Menswear, footwear and accessories chosen and cut for the way you actually live.
      </p>
    </section>
  );
}
