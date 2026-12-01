"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { craft, stats } from "@/data/home";

const tile =
  "group relative overflow-hidden rounded-[4px] p-[clamp(22px,2vw,36px)] transition-transform duration-700 ease-luxe hover:-translate-y-1";

export function CraftBento() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      // count-ups (run for everyone; reduced motion just lands instantly)
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
        const end = Number(el.dataset.count);
        const o = { v: 0 };
        gsap.to(o, {
          v: end,
          duration: reduce ? 0 : 2.2,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
          onUpdate: () => (el.textContent = String(Math.round(o.v))),
        });
      });

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-bento]", {
          y: 90,
          opacity: 0,
          scale: 0.94,
          duration: 1.2,
          stagger: 0.09,
          scrollTrigger: { trigger: "[data-bento-grid]", start: "top 78%" },
        });
        // fabric macro: slow push-in while in view
        gsap.fromTo(
          "[data-weave]",
          { scale: 1.5, rotate: -6 },
          { scale: 1, rotate: 0, ease: "none", scrollTrigger: { trigger: "[data-weave]", start: "top bottom", end: "bottom top", scrub: true } },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} data-theme="light" aria-labelledby="craft-title" className="bg-paper px-gutter py-[clamp(90px,14vh,180px)]">
      <div data-bento-grid className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 lg:grid-rows-[minmax(260px,auto)_minmax(260px,auto)]">
        {/* A — headline + numbers */}
        <div data-bento className={`${tile} bg-night text-paper md:col-span-2 lg:row-span-2`}>
          <div aria-hidden="true" className="absolute -top-1/3 -right-1/4 h-[80%] w-[80%] rounded-full bg-white/[0.05] blur-[90px]" />
          <div className="relative">
            <p className="font-grotesk text-[11px] font-medium tracking-[0.24em] uppercase">
              <span className="text-stone">05</span>&nbsp;&nbsp;&nbsp;The craft
            </p>
            <h2 id="craft-title" className="mt-4 font-poster text-[clamp(46px,5.4vw,104px)]">
              Made to be <span className="accent-serif text-stone">lived in.</span>
            </h2>
          </div>
          <dl className="relative mt-[clamp(28px,5vh,56px)] grid grid-cols-2 gap-x-6 gap-y-8">
            {stats.map((s) => (
              <div key={s.label} className="border-t border-paper/15 pt-4">
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <span className="font-poster text-[clamp(40px,4vw,76px)] text-paper tabular-nums [--wdth:85]">
                    <span data-count={s.value}>{s.value}</span>
                    <span className="accent-serif ml-1 text-[0.45em] text-stone">{s.suffix}</span>
                  </span>
                  <span aria-hidden="true" className="mt-2 block max-w-[24ch] font-sans text-[14px] leading-[1.5] font-medium text-paper/65">
                    {s.label}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* B, C, D — craft notes */}
        {craft.map((c, i) => (
          <div
            key={c.title}
            data-bento
            className={`${tile} flex flex-col justify-between ${["bg-paper-2 text-night", "bg-white text-night ring-1 ring-night/8", "bg-smoke text-paper"][i]}`}
          >
            <span className="font-grotesk text-[11px] font-medium tracking-[0.24em] uppercase opacity-60">0{i + 1}</span>
            <div className="mt-10">
              <h3 className="font-poster text-[clamp(22px,1.8vw,30px)] leading-[1.05]">
                {c.title}
              </h3>
              <p className="mt-3 max-w-[30ch] font-sans text-[15px] leading-[1.65] opacity-70">{c.body}</p>
            </div>
          </div>
        ))}

        {/* E — fabric macro */}
        <div data-bento className={`${tile} min-h-[260px] bg-night text-paper`}>
          <div
            data-weave
            aria-hidden="true"
            className="absolute -inset-[20%] [background:repeating-linear-gradient(45deg,rgba(255,255,255,0.07)_0_2px,transparent_2px_7px),repeating-linear-gradient(-45deg,rgba(0,0,0,0.35)_0_2px,transparent_2px_7px),linear-gradient(135deg,#2a2a2d,#0b0b0c)]"
          />
          <div className="relative flex h-full flex-col justify-end">
            <p className="font-grotesk text-[11px] font-medium tracking-[0.24em] uppercase opacity-60">Up close</p>
            <p className="mt-2 font-poster text-[clamp(22px,1.8vw,30px)] leading-[1.05]">
              Feel it before you wear it.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
