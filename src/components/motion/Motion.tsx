"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

/* ------------------------------------------------------------------ */
/*  Smooth scroll                                                      */
/* ------------------------------------------------------------------ */
let lenis: Lenis | null = null;

/** Scroll the page — smoothly via Lenis when it's running, natively otherwise. */
export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y, { duration: 1.4 });
  else window.scrollTo({ top: y, behavior: "smooth" });
}

/**
 * Site-wide motion. Renders nothing; it wires up:
 *  - Lenis smooth scrolling on desktop (native scroll on touch devices),
 *    driven by GSAP's ticker so ScrollTrigger stays in sync;
 *  - scroll reveals declared with data attributes in plain markup, so
 *    server components can opt in without becoming client components:
 *
 *    data-reveal           fade + rise when the element enters
 *    data-reveal-stagger   same, for each direct child, in batches
 *    data-reveal-text      heading lines rise out of a mask
 *    data-reveal-image     image wrapper wipes up, inner image settles
 *    data-parallax="12"    element drifts ±12% while its parent scrolls past
 *    data-intro            direct children fade in on load (hero copy)
 *
 * Elements start hidden via CSS only when <html> has the `motion` class,
 * which an inline script adds (and removes again if this never runs), so
 * content is always visible without JS or with reduced motion.
 */
export function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (reduce || coarse) return;

    lenis = new Lenis({ lerp: 0.11, anchors: true });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis?.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = null;
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("motion")) return;

    const ease = "power3.out";
    const start = "top 88%";

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-intro]").forEach((el) => {
        gsap.fromTo(
          el.children,
          { autoAlpha: 0, y: 24 },
          { autoAlpha: 1, y: 0, duration: 1.1, ease, stagger: 0.1, delay: 0.15 },
        );
        gsap.set(el, { autoAlpha: 1 });
      });

      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.fromTo(
          el,
          { autoAlpha: 0, y: 32 },
          { autoAlpha: 1, y: 0, duration: 1, ease, scrollTrigger: { trigger: el, start, once: true } },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-reveal-stagger]").forEach((list) => {
        const items = Array.from(list.children) as HTMLElement[];
        gsap.set(list, { autoAlpha: 1 });
        gsap.set(items, { autoAlpha: 0, y: 28 });
        ScrollTrigger.batch(items, {
          start: "top 92%",
          once: true,
          onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.9, ease, stagger: 0.08 }),
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-reveal-text]").forEach((el) => {
        SplitText.create(el, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit(self) {
            gsap.set(el, { autoAlpha: 1 });
            return gsap.from(self.lines, {
              yPercent: 110,
              duration: 1.1,
              ease,
              stagger: 0.08,
              scrollTrigger: { trigger: el, start: "top 92%", once: true },
            });
          },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-reveal-image]").forEach((el) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 85%", once: true } });
        tl.fromTo(
          el,
          { autoAlpha: 1, clipPath: "inset(100% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "power4.inOut" },
        );
        if (el.firstElementChild) {
          tl.fromTo(el.firstElementChild, { scale: 1.18 }, { scale: 1, duration: 1.8, ease }, 0);
        }
      });

      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        const amount = Number(el.dataset.parallax) || 10;
        gsap.fromTo(
          el,
          { yPercent: -amount, scale: 1 + amount / 50 },
          {
            yPercent: amount,
            ease: "none",
            scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });
    });

    root.classList.add("motion-ready");
    // Layout can shift as images and fonts arrive — re-measure triggers.
    const refresh = () => ScrollTrigger.refresh();
    const raf = requestAnimationFrame(refresh);
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("load", refresh);
      ctx.revert();
    };
  }, [pathname]);

  return null;
}

/**
 * Inline <head> script: opt into reveal states before first paint (so
 * nothing flashes in then hides), unless the user prefers reduced motion.
 * If the Motion component hasn't started within 4s, show everything.
 */
export const motionBootScript = `(function(){var d=document.documentElement;if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;d.classList.add('motion');setTimeout(function(){if(!d.classList.contains('motion-ready'))d.classList.remove('motion')},4000)})();`;
