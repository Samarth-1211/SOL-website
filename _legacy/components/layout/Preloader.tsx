"use client";

import { useEffect, useRef } from "react";
import { useLenis } from "lenis/react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useIntro } from "@/components/providers/IntroProvider";
import { SolMark } from "@/components/brand/SolMark";

/**
 * Brand curtain. Full sequence on the first visit of a session,
 * a quick fade on repeat visits, instant for reduced-motion users.
 */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const { setIntroDone } = useIntro();
  const lenis = useLenis();
  const lenisRef = useRef(lenis);

  // Lenis mounts asynchronously — keep scroll locked while the curtain is down.
  useEffect(() => {
    lenisRef.current = lenis;
    if (document.documentElement.classList.contains("is-loading")) lenis?.stop();
  }, [lenis]);

  useGSAP(
    () => {
      const html = document.documentElement;
      html.classList.add("is-loading");
      lenisRef.current?.stop();

      let seen = false;
      try {
        seen = sessionStorage.getItem("sol:intro") === "1";
        sessionStorage.setItem("sol:intro", "1");
      } catch {
        /* storage blocked — treat as first visit */
      }
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const finish = () => {
        html.classList.remove("is-loading");
        lenisRef.current?.start();
        gsap.set(root.current, { autoAlpha: 0, pointerEvents: "none" });
      };

      if (reduce) {
        setIntroDone(true);
        finish();
        return;
      }

      if (seen) {
        gsap.set("[data-pl-mark], [data-pl-sub], [data-pl-bar]", { autoAlpha: 0 });
        gsap
          .timeline({ onComplete: finish })
          .call(() => setIntroDone(true), [], 0.15)
          .to(root.current, { autoAlpha: 0, duration: 0.7, ease: "power2.out" }, 0.1);
        return;
      }

      const counter = { v: 0 };
      const counterEl = root.current?.querySelector<HTMLElement>("[data-pl-count]");

      gsap
        .timeline({ onComplete: finish })
        // glyphs rise inside the SVG viewBox (which clips them) — S, dot, O, dot, L
        .from("[data-mark-part]", {
          y: 46,
          duration: 1.2,
          stagger: 0.08,
          ease: "luxe",
        })
        .from("[data-pl-sub]", { autoAlpha: 0, y: 8, duration: 0.9 }, 0.45)
        .fromTo(
          "[data-pl-bar]",
          { scaleX: 0 },
          { scaleX: 1, duration: 1.5, ease: "silk" },
          0.2,
        )
        .to(
          counter,
          {
            v: 100,
            duration: 1.5,
            ease: "silk",
            onUpdate: () => {
              if (counterEl) counterEl.textContent = String(Math.round(counter.v)).padStart(3, "0");
            },
          },
          0.2,
        )
        .to("[data-mark-part]", { y: -46, duration: 0.8, stagger: 0.05, ease: "power3.in" }, 1.85)
        .to("[data-pl-sub], [data-pl-meta]", { autoAlpha: 0, duration: 0.4 }, 1.85)
        .call(() => setIntroDone(true), [], 2.25)
        .to(
          root.current,
          { clipPath: "inset(0% 0% 100% 0%)", duration: 1.3, ease: "expo.inOut" },
          2.15,
        );
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      className="preloader bg-satin fixed inset-0 z-[100] flex flex-col items-center justify-center"
      style={{ clipPath: "inset(0% 0% 0% 0%)" }}
      aria-hidden="true"
    >
      {/* soft key light */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[60vmin] w-[60vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/[0.04] blur-[90px]" />

      <SolMark data-pl-mark aria-hidden="true" className="relative h-auto w-[clamp(200px,34vw,520px)] text-white" />
      <p
        data-pl-sub
        className="mt-[clamp(18px,2.6vw,36px)] font-sans text-[10px] font-bold tracking-[0.55em] text-white/85 uppercase md:text-[11px]"
      >
        Soul of Lifestyle
      </p>

      <div data-pl-meta className="absolute inset-x-[var(--gutter)] bottom-[clamp(28px,5vh,56px)]">
        <div className="mb-3 flex items-end justify-between font-grotesk text-[10px] font-bold tracking-[0.3em] text-white/75 uppercase">
          <span>Menswear · Footwear · Accessories</span>
          <span data-pl-count className="font-grotesk text-[clamp(13px,1vw,15px)] font-medium tracking-[0.2em] tabular-nums text-white/80">
            000
          </span>
        </div>
        <div className="h-px w-full bg-white/15">
          <div data-pl-bar className="h-px w-full origin-left bg-white" />
        </div>
      </div>
    </div>
  );
}
