"use client";

import clsx from "clsx";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { marqueeRows } from "@/data/home";

const ROWS = [
  { text: "text-paper", dir: 1 },
  { text: "text-outline text-paper/60", dir: -1 },
];

/**
 * Two oversized type rows on black, one solid, one outlined. They drift
 * forever; scrolling grabs them — velocity speeds them up and direction
 * flips them, with a slight skew.
 */
export function KineticMarquee() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const loops = gsap.utils.toArray<HTMLElement>("[data-tape]").map((el, i) =>
          gsap.fromTo(
            el,
            { xPercent: ROWS[i].dir === 1 ? 0 : -50 },
            { xPercent: ROWS[i].dir === 1 ? -50 : 0, duration: 40, ease: "none", repeat: -1 },
          ),
        );
        const skewTo = gsap.quickTo("[data-tape]", "skewX", { duration: 0.6, ease: "power3.out" });

        const st = ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            const v = self.getVelocity();
            const boost = 1 + Math.min(Math.abs(v) / 260, 5);
            loops.forEach((t) => gsap.to(t, { timeScale: boost * self.direction, duration: 0.2, overwrite: true }));
            skewTo(gsap.utils.clamp(-6, 6, v / -260));
          },
        });
        const settle = () => {
          skewTo(0);
          loops.forEach((t) => gsap.to(t, { timeScale: Math.sign(t.timeScale()) || 1, duration: 1.2 }));
        };
        ScrollTrigger.addEventListener("scrollEnd", settle);
        return () => {
          st.kill();
          ScrollTrigger.removeEventListener("scrollEnd", settle);
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      data-theme="dark"
      aria-label="Soul of Lifestyle"
      className="relative overflow-hidden bg-night py-[clamp(64px,9vw,140px)]"
    >
      {marqueeRows.map((row, i) => {
        const items = [...row, ...row, ...row, ...row];
        return (
          <div key={i} className={clsx("relative", i === 1 && "mt-[clamp(4px,0.6vw,10px)]")}>
            <div data-tape className="flex w-max items-center will-change-transform">
              {[0, 1].map((half) => (
                <div key={half} className="flex items-center" aria-hidden={half === 1}>
                  {items.map((word, j) => (
                    <span key={j} className="flex items-center">
                      <span className={clsx("font-poster px-[clamp(18px,2.4vw,48px)] text-[clamp(44px,7.4vw,140px)]", ROWS[i].text)}>
                        {word}
                      </span>
                      <span aria-hidden="true" className="h-[clamp(6px,0.6vw,10px)] w-[clamp(6px,0.6vw,10px)] shrink-0 rounded-full bg-stone" />
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </section>
  );
}
