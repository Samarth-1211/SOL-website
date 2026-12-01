"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { ArrowRightIcon } from "@/components/icons/UiIcons";

const PERKS = ["First access to every drop", "Members-only pieces", "Styling notes, no spam"];

/**
 * Lead capture through exclusivity (not discounts).
 * NOTE: no email provider is wired yet — submission only confirms locally.
 */
export function InnerCircle() {
  const root = useRef<HTMLElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const [joined, setJoined] = useState(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-ic-card]",
          { clipPath: "inset(12% 8% 12% 8% round 4px)", scale: 0.94 },
          {
            clipPath: "inset(0% 0% 0% 0% round 4px)",
            scale: 1,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top 95%", end: "top 30%", scrub: true },
          },
        );
        gsap.from("[data-ic-reveal]", {
          y: 50,
          opacity: 0,
          duration: 1,
          stagger: 0.08,
          scrollTrigger: { trigger: root.current, start: "top 60%" },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!glow.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    gsap.to(glow.current, { x: e.clientX - r.left, y: e.clientY - r.top, duration: 1, ease: "power3.out" });
  };

  return (
    <section ref={root} data-theme="light" aria-labelledby="ic-title" className="bg-paper px-gutter pb-[clamp(60px,10vh,120px)]">
      <div
        data-ic-card
        onPointerMove={onMove}
        data-theme="dark"
        className="relative isolate overflow-hidden rounded-[4px] bg-night px-[clamp(24px,5vw,96px)] py-[clamp(56px,10vh,120px)] text-paper"
      >
        <div
          ref={glow}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 -z-10 -mt-[22vmax] -ml-[22vmax] h-[44vmax] w-[44vmax] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.08),transparent_60%)]"
        />
        
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div>
            <p data-ic-reveal className="font-grotesk text-[11px] font-medium tracking-[0.24em] uppercase">
              <span className="text-stone">08</span>&nbsp;&nbsp;&nbsp;Members shop first
            </p>
            <h2 data-ic-reveal id="ic-title" className="mt-5 font-poster text-[clamp(48px,6.6vw,128px)]">
              Join the
              <br />
              <span className="accent-serif text-stone">inner circle.</span>
            </h2>
          </div>

          <div data-ic-reveal>
            <ul className="mb-7 space-y-2.5">
              {PERKS.map((p) => (
                <li key={p} className="flex items-center gap-4 font-sans text-[clamp(14.5px,1.02vw,16.5px)] text-paper/80">
                  <span aria-hidden="true" className="h-px w-6 shrink-0 bg-stone" />
                  {p}
                </li>
              ))}
            </ul>

            {joined ? (
              <p role="status" className="border border-paper/20 px-7 py-5 font-grotesk text-[12px] font-medium tracking-[0.2em] text-paper uppercase">
                You&rsquo;re in. Watch your inbox.
              </p>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setJoined(true);
                }}
                className="ring-sheen flex items-center gap-2 p-1.5 pl-5 [--ring-fill:#0b0b0c]"
              >
                <label htmlFor="ic-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="ic-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="your@email.com"
                  className="min-w-0 flex-1 bg-transparent py-3 font-sans text-[16px] font-medium text-paper placeholder:text-paper/45 focus:outline-none"
                />
                <button
                  type="submit"
                  className="group grid h-12 shrink-0 place-items-center bg-paper px-6 font-grotesk text-[11.5px] font-semibold tracking-[0.2em] text-night uppercase transition-[background-color,color] duration-500 ease-luxe hover:bg-stone hover:text-paper"
                >
                  <span className="flex items-center gap-2">
                    Join
                    <ArrowRightIcon className="h-4 w-4 transition-transform duration-500 ease-luxe group-hover:translate-x-1" />
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
