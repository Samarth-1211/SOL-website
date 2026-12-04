"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { SolMark } from "@/components/brand/SolMark";
import { setScrollLock } from "@/components/motion/Motion";
import { FORM_TIME, startLogoParticles, type ParticleController } from "./logoParticles";
import { markIntroDone } from "./introSignal";

// useLayoutEffect warns during SSR; this only matters on the client.
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const TAGLINE = "Soul of Lifestyle";

/**
 * Opening sequence, first landing on the home page per session:
 *   1. points of warm light drift in and assemble the S.O.L mark (WebGL);
 *   2. the crisp vector mark takes over, a light sweep passes across it,
 *      "Soul of Lifestyle" rises in underneath;
 *   3. two curtains (ink, then sand) lift away to reveal the hero.
 * Click, tap or press any key to skip. Without WebGL the vector mark
 * animates in on its own; with reduced motion the intro never shows.
 */
export function Intro() {
  const [active, setActive] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const logo = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    const html = document.documentElement;
    const el = root.current;
    if (!el || !html.classList.contains("intro-on")) {
      setActive(false);
      return;
    }

    setScrollLock(true);
    window.scrollTo(0, 0);

    let particles: ParticleController | null = null;
    try {
      if (canvas.current && logo.current) {
        particles = startLogoParticles(canvas.current, logo.current.getBoundingClientRect());
      }
    } catch {
      particles = null;
    }

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      particles?.stop();
      particles = null;
      markIntroDone();
      setScrollLock(false);
      html.classList.remove("intro-on");
      html.classList.add("intro-skip");
      try {
        sessionStorage.setItem("sol-intro", "1");
      } catch {}
      setActive(false);
    };

    const q = gsap.utils.selector(el);
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: finish });
      const logoIn = particles ? FORM_TIME - 0.1 : 0.35;

      if (particles) {
        tl.set(q("[data-intro-logo]"), { autoAlpha: 0 }, 0)
          .to(q("[data-intro-logo]"), { autoAlpha: 1, duration: 0.6, ease: "power1.inOut" }, logoIn)
          .to(q("canvas"), { autoAlpha: 0, duration: 0.8, ease: "power1.inOut" }, logoIn + 0.15);
      } else {
        tl.fromTo(
          q("[data-mark-part]"),
          { autoAlpha: 0, y: 18, filter: "blur(10px)" },
          { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 1.1, stagger: 0.09 },
          0.1,
        );
      }

      tl.fromTo(
        q("[data-intro-char]"),
        { yPercent: 110 },
        { yPercent: 0, duration: 0.9, stagger: 0.028 },
        logoIn + 0.2,
      )
        .fromTo(q("[data-intro-rule]"), { scaleX: 0 }, { scaleX: 1, duration: 1, ease: "power2.inOut" }, logoIn + 0.35)
        .addLabel("exit", logoIn + 1.15)
        .to(q("[data-intro-content]"), { y: -36, autoAlpha: 0, duration: 0.7, ease: "power2.in" }, "exit")
        .to(q("[data-intro-front]"), { yPercent: -100, duration: 1.15, ease: "power4.inOut" }, "exit+=0.1")
        .to(q("[data-intro-back]"), { yPercent: -100, duration: 1.15, ease: "power4.inOut" }, "exit+=0.24")
        .call(markIntroDone, [], "exit+=0.45");

      const skip = () => {
        if (tl.time() < tl.labels.exit) tl.seek("exit");
      };
      el.addEventListener("pointerdown", skip);
      window.addEventListener("keydown", skip);
      return () => {
        el.removeEventListener("pointerdown", skip);
        window.removeEventListener("keydown", skip);
      };
    }, el);

    // Never hold the page hostage, whatever happens to the timeline.
    const guard = window.setTimeout(finish, 7000);

    return () => {
      window.clearTimeout(guard);
      ctx.revert();
      if (!finished) {
        particles?.stop();
        setScrollLock(false);
      }
    };
  }, []);

  if (!active) return null;

  return (
    <div ref={root} className="sol-intro fixed inset-0 z-[90] cursor-pointer select-none" data-lenis-prevent>
      <div data-intro-back aria-hidden="true" className="absolute inset-0 bg-sand-2" />
      <div
        data-intro-front
        className="absolute inset-0 overflow-hidden bg-[#0e0c0a] bg-[radial-gradient(ellipse_at_center,#1d1915_0%,#0e0c0a_68%)] text-[#f3efe9]"
      >
        <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />

        <div data-intro-content className="absolute inset-0 flex flex-col items-center justify-center px-4">
          <div ref={logo} data-intro-logo className="w-[min(70vw,560px)]">
            <SolMark className="block h-auto w-full" />
          </div>
          <p aria-label={TAGLINE} className="mt-7 flex overflow-hidden pb-[0.15em] text-[11px] font-medium tracking-[0.5em] uppercase text-[#f3efe9]/75 md:mt-9 md:text-[13px]">
            {TAGLINE.split("").map((ch, i) => (
              <span key={i} data-intro-char aria-hidden="true" className="inline-block whitespace-pre">
                {ch}
              </span>
            ))}
          </p>
          <span data-intro-rule aria-hidden="true" className="mt-6 block h-px w-14 origin-center bg-[#f3efe9]/40" />
        </div>

        <button
          type="button"
          className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[11px] font-medium tracking-[0.3em] uppercase text-[#f3efe9]/45 transition-colors hover:text-[#f3efe9] md:bottom-10"
        >
          Skip intro
        </button>
      </div>
    </div>
  );
}
