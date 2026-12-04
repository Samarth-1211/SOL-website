"use client";

import { useEffect, useRef } from "react";

/**
 * Muted, looping background film for the ramp teaser. Uses the mobile cut on
 * phones when there is one, plays only while on screen, and stays on the
 * poster frame for people who prefer reduced motion.
 */
export function RampTeaserVideo({ desktop, mobile, poster }: { desktop?: string; mobile?: string; poster?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const src = (window.matchMedia("(max-width: 767px)").matches && mobile) || desktop || mobile;
    if (!src) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.src = src;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) void el.play().catch(() => {});
      else el.pause();
    });
    io.observe(el);
    return () => io.disconnect();
  }, [desktop, mobile]);

  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload="none"
      poster={poster}
      onPlaying={(e) => (e.currentTarget.style.opacity = "1")}
      className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-1000"
    />
  );
}
