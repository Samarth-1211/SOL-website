"use client";

import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import clsx from "clsx";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ButtonLink } from "@/components/ui/Button";
import { WishlistButton } from "@/components/product/WishlistButton";
import { scrollToY } from "@/components/motion/Motion";
import { focusAt, progressFor, rawAt, type RampLook, type RampState } from "./types";

gsap.registerPlugin(ScrollTrigger);

// three.js only ever loads on this page, and only in the browser.
const RampScene = dynamic(() => import("./RampScene"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 flex items-center justify-center">
      <span className="eyebrow animate-pulse text-muted">Setting the stage…</span>
    </div>
  ),
});

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The Ramp — a scroll-driven runway. The section is one screen tall per
 * look; a sticky full-screen canvas sits inside it and scroll progress
 * drives which look is walking / posing. Product details sit in an HTML
 * card over the canvas so they stay crisp, accessible and clickable.
 */
export function RampExperience({ looks }: { looks: RampLook[] }) {
  const count = looks.length;
  const section = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const stateRef = useRef<RampState>({ target: -1, focus: -1, raw: -1, rawFocus: -1 });
  const [view, setView] = useState({ index: 0, card: false, intro: true });

  useEffect(() => {
    const update = (progress: number) => {
      const focus = focusAt(progress, count);
      stateRef.current.target = focus;
      stateRef.current.raw = rawAt(progress, count);
      if (bar.current) bar.current.style.transform = `scaleX(${progress})`;
      const index = Math.min(Math.max(Math.round(focus), 0), count - 1);
      const card = focus > -0.3 && Math.abs(focus - Math.round(focus)) < 0.3;
      const intro = focus < -0.55;
      setView((v) => (v.index === index && v.card === card && v.intro === intro ? v : { index, card, intro }));
    };
    const trigger = ScrollTrigger.create({
      trigger: section.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => update(self.progress),
      onRefresh: (self) => update(self.progress),
    });
    return () => trigger.kill();
  }, [count]);

  const goTo = (i: number) => {
    const el = section.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    scrollToY(top + progressFor(i, count) * (el.offsetHeight - window.innerHeight) + 2);
  };

  const look = looks[view.index];

  return (
    <section ref={section} aria-label="The Ramp — 3D lookbook" style={{ height: `${(count + 1) * 100}svh` }} className="relative">
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-sand">
        <SceneBoundary>
          <RampScene looks={looks} stateRef={stateRef} />
        </SceneBoundary>

        {/* Intro — fades as the first look walks in */}
        <div
          className={clsx(
            "pointer-events-none absolute inset-0 flex flex-col items-center px-4 pt-[5svh] pb-8 text-center transition-all duration-700 ease-[var(--ease-out-soft)] md:pt-[14svh]",
            view.intro ? "opacity-100" : "-translate-y-6 opacity-0",
          )}
        >
          <p className="eyebrow text-muted">S.O.L · The Ramp</p>
          <h1 className="mt-2 text-[30px] leading-[1.02] font-semibold tracking-[-0.03em] text-balance sm:mt-3 sm:text-[40px] md:text-[72px]">
            The season, walked.
          </h1>
          <p className="mx-auto mt-2.5 max-w-[19rem] text-[13px] leading-snug text-muted sm:mt-4 sm:max-w-sm sm:text-[15px] sm:leading-normal">
            Scroll to bring each look down the ramp — every look turns at the end. Tap one to shop it.
          </p>
          <div aria-hidden="true" className="mt-auto h-12 w-px overflow-hidden bg-ink/15">
            <div className="h-1/2 w-full animate-[ramp-scroll_1.8s_var(--ease-out-soft)_infinite] bg-ink" />
          </div>
        </div>

        {/* Product card for the look that's posing */}
        <div
          aria-live="polite"
          className={clsx(
            "absolute inset-x-4 bottom-5 bg-white/92 p-5 shadow-[0_20px_40px_-24px_rgba(0,0,0,0.25)] backdrop-blur-md transition-all duration-500 ease-[var(--ease-out-soft)] md:inset-x-auto md:bottom-12 md:left-12 md:w-[360px] md:p-6",
            view.card ? "opacity-100" : "pointer-events-none translate-y-4 opacity-0",
          )}
        >
          <p className="eyebrow text-muted">
            Look {pad(view.index + 1)} / {pad(count)} · {look.category}
          </p>
          <h2 className="mt-2 text-[19px] leading-snug font-semibold tracking-[-0.01em] md:text-[22px]">{look.name}</h2>
          <div className="mt-1.5 flex items-center justify-between">
            <p className="text-[15px] font-semibold">{look.price}</p>
            <ul className="flex gap-1.5" aria-label={`${look.colours.length} colours`}>
              {look.colours.map((c) => (
                <li key={c.name} title={c.name} className="size-3 rounded-full ring-1 ring-black/15" style={{ backgroundColor: c.hex }} />
              ))}
            </ul>
          </div>
          <div className="mt-4 flex gap-2">
            <ButtonLink href={look.href} className="flex-1" tabIndex={view.card ? 0 : -1}>
              Shop this look
            </ButtonLink>
            <WishlistButton slug={look.slug} name={look.name} className="size-12 shrink-0 border border-line hover:border-ink" />
          </div>
        </div>

        {/* Look index — jump to any look */}
        <nav aria-label="Looks" className="absolute top-1/2 right-5 hidden -translate-y-1/2 md:block">
          <ol className="flex flex-col items-end gap-3">
            {looks.map((l, i) => (
              <li key={l.slug}>
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Look ${i + 1}: ${l.name}`}
                  aria-current={view.index === i && !view.intro ? "true" : undefined}
                  className="group flex items-center gap-3 py-1"
                >
                  <span className="eyebrow text-ink/0 transition-colors group-hover:text-muted">{pad(i + 1)}</span>
                  <span
                    className={clsx(
                      "block h-px transition-all duration-500",
                      view.index === i && !view.intro ? "w-10 bg-ink" : "w-5 bg-ink/25 group-hover:bg-ink/60",
                    )}
                  />
                </button>
              </li>
            ))}
          </ol>
        </nav>

        {/* Overall progress */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 bg-ink/10">
          <div ref={bar} className="h-full origin-left scale-x-0 bg-ink" />
        </div>
      </div>
    </section>
  );
}

/** If WebGL isn't available, say so and point to the grid below. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="absolute inset-0 flex items-center justify-center px-6 text-center">
        <p className="max-w-sm text-[15px] text-muted">
          The 3D ramp needs WebGL, which isn&apos;t available in this browser. Every look is listed below.
        </p>
      </div>
    );
  }
}
