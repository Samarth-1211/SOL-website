"use client";

import clsx from "clsx";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useInView, useReducedMotion, useWebGL } from "@/hooks/useEnv";
import { ChapterCanvas } from "@/components/webgl";
import { createDriver } from "@/components/webgl/driver";
import { chapters } from "@/data/home";

const MOOD_BG = [
  "bg-[radial-gradient(55%_60%_at_68%_50%,#26262a_0%,#121214_55%,#0b0b0c_85%)]",
  "bg-[radial-gradient(55%_60%_at_68%_50%,#2c2a27_0%,#141312_55%,#0b0b0c_85%)]",
  "bg-[radial-gradient(55%_60%_at_68%_50%,#2e2e31_0%,#151517_55%,#0b0b0c_85%)]",
];

export function Chapters() {
  const root = useRef<HTMLElement>(null);
  const driver = useRef(createDriver());
  const reduced = useReducedMotion();
  const webgl = useWebGL();
  const inView = useInView(root, "100px");
  const n = chapters.length;

  useGSAP(
    () => {
      const el = root.current!;
      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        driver.current.px = ((e.clientX - r.left) / r.width) * 2 - 1;
        driver.current.py = -(((e.clientY - r.top) / r.height) * 2 - 1);
      };
      el.addEventListener("pointermove", onMove);

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set("[data-ch-word]:not(:first-child)", { yPercent: 105 });
        gsap.set("[data-ch-copy]:not(:first-child)", { autoAlpha: 0, y: 40 });
        gsap.set("[data-ch-bg]:not(:first-child)", { autoAlpha: 0 });

        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut", duration: 0.5 },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: () => `+=${window.innerHeight * (n - 0.4)}`,
            pin: true,
            scrub: 0.8,
            onUpdate: (self) => {
              driver.current.progress = self.progress * (n - 1);
              gsap.set("[data-ch-meter]", { scaleY: self.progress });
            },
          },
        });

        const words = gsap.utils.toArray<HTMLElement>("[data-ch-word]");
        const copies = gsap.utils.toArray<HTMLElement>("[data-ch-copy]");
        const bgs = gsap.utils.toArray<HTMLElement>("[data-ch-bg]");
        const nums = gsap.utils.toArray<HTMLElement>("[data-ch-num]");
        for (let i = 1; i < n; i++) {
          const at = i - 0.5;
          tl.to(words[i - 1], { yPercent: -105 }, at)
            .fromTo(words[i], { yPercent: 105 }, { yPercent: 0 }, at)
            .to(copies[i - 1], { autoAlpha: 0, y: -40, duration: 0.35 }, at)
            .fromTo(copies[i], { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.35 }, at + 0.15)
            .to(bgs[i], { autoAlpha: 1 }, at)
            .to(nums[i - 1], { opacity: 0.25 }, at)
            .to(nums[i], { opacity: 1 }, at);
        }
        tl.to({}, { duration: 0.5 }); // hold on the last chapter
      });

      return () => {
        el.removeEventListener("pointermove", onMove);
        mm.revert();
      };
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      data-theme="dark"
      aria-labelledby="chapters-title"
      className="relative isolate h-[100svh] min-h-[620px] overflow-hidden bg-night text-paper motion-reduce:h-auto"
    >
      {/* chapter moods */}
      {MOOD_BG.map((bg, i) => (
        <div key={i} data-ch-bg aria-hidden="true" className={clsx("absolute inset-0 -z-20", bg)} />
      ))}
      {webgl && (
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 transition-opacity duration-1000 starting:opacity-0 max-lg:top-[-14%] max-lg:bottom-[28%]"
        >
          <ChapterCanvas driver={driver} active={inView} still={reduced} />
        </div>
      )}

      <div className="relative flex h-full flex-col justify-between px-gutter pt-[calc(var(--header-h)+24px)] pb-[clamp(28px,6vh,64px)]">
        <div className="flex items-center justify-between">
          <h2 id="chapters-title" className="font-grotesk text-[11px] font-medium tracking-[0.24em] uppercase">
            <span className="text-stone">04</span>&nbsp;&nbsp;&nbsp;Campaign — Drop 01
          </h2>
          <ol className="flex gap-4 font-grotesk text-[11px] font-medium tracking-[0.2em]" aria-label="Chapters">
            {chapters.map((c, i) => (
              <li key={c.no} data-ch-num className={i === 0 ? "opacity-100" : "opacity-25"}>
                {c.no}
              </li>
            ))}
          </ol>
        </div>

        <div className="flex items-end gap-[clamp(16px,2vw,40px)]">
          {/* vertical meter */}
          <div aria-hidden="true" className="mb-3 hidden h-[clamp(120px,22vh,240px)] w-[3px] shrink-0 overflow-hidden rounded-full bg-paper/15 lg:block">
            <div data-ch-meter className="h-full w-full origin-top scale-y-0 bg-paper" />
          </div>

          <div className="w-full">
            {/* big swapping word */}
            <h3 className="grid overflow-hidden pt-[0.06em] font-poster text-[clamp(52px,14vw,260px)] [--wdth:112]">
              {chapters.map((c, i) => (
                <span key={c.word} data-ch-word className={clsx("col-start-1 row-start-1 block motion-reduce:row-start-auto", i === 1 && "text-outline")}>
                  {c.word}
                </span>
              ))}
            </h3>

            {/* copy */}
            <div className="mt-[clamp(10px,2vh,24px)] grid">
              {chapters.map((c) => (
                <div key={c.no} data-ch-copy className="col-start-1 row-start-1 max-w-[42ch] lg:max-w-[38vw] motion-reduce:row-start-auto motion-reduce:mb-8">
                  <p className="accent-serif text-[clamp(26px,2.4vw,40px)] leading-[1.1] text-paper">
                    {c.title}
                  </p>
                  <p className="mt-3 font-sans text-[clamp(14.5px,1.02vw,16.5px)] leading-[1.7] text-paper/60">{c.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
