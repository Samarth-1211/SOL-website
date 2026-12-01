"use client";

import { useEffect, useRef } from "react";
import { useLenis } from "lenis/react";
import { gsap } from "@/lib/gsap";
import { SearchBar } from "@/components/ui/SearchBar";
import { CloseIcon } from "@/components/icons/UiIcons";

/**
 * Full-screen search, opened from the header. Curtain drops from the top,
 * scroll is locked, Esc closes and focus returns to the trigger.
 */
export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const touched = useRef(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (!open && !touched.current) return;
    touched.current = true;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const d = reduce ? 0 : 1;

    if (open) {
      lenis?.stop();
      const prev = document.activeElement as HTMLElement | null;
      const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
      window.addEventListener("keydown", onKey);
      gsap
        .timeline()
        .set(el, { visibility: "visible" })
        .fromTo(el, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9 * d, ease: "expo.inOut" })
        .fromTo(el.querySelectorAll("[data-so-item]"), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9 * d, stagger: 0.06 }, 0.35 * d)
        .call(() => el.querySelector<HTMLInputElement>("input[name='q']")?.focus());
      return () => {
        window.removeEventListener("keydown", onKey);
        prev?.focus?.();
      };
    }
    lenis?.start();
    gsap
      .timeline()
      .to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.7 * d, ease: "expo.inOut" })
      .set(el, { visibility: "hidden" });
  }, [open, lenis, onClose]);

  return (
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label="Search"
      className="invisible fixed inset-0 z-[70] flex flex-col bg-night px-gutter pt-[calc(var(--header-h)*0.4)] text-paper"
      style={{ clipPath: "inset(0% 0% 100% 0%)" }}
    >
      <div className="flex h-[var(--header-h)] items-center justify-between">
        <p data-so-item className="font-grotesk text-[11.5px] font-semibold tracking-[0.22em] text-stone uppercase">
          Search S.O.L
        </p>
        <button
          data-so-item
          type="button"
          onClick={onClose}
          aria-label="Close search"
          className="grid h-11 w-11 place-items-center text-paper transition-transform duration-500 hover:rotate-90"
        >
          <CloseIcon className="h-7 w-7" />
        </button>
      </div>

      <div className="mx-auto mt-[8vh] w-full max-w-[980px]">
        <p data-so-item className="mb-8 font-poster text-[clamp(40px,6vw,96px)]">
          What are you <span className="accent-serif text-stone">looking for?</span>
        </p>
        <div data-so-item>
          <SearchBar tone="dark" size="lg" onNavigate={onClose} />
        </div>
      </div>
    </div>
  );
}
