"use client";

import { useEffect, useRef } from "react";
import { STACK_MQ } from "@/lib/media";

/**
 * Warm dust drifting through the showroom light. A tiny 2D-canvas particle
 * field: no dependencies, capped DPR, paused off-screen / in background tabs,
 * and never rendered for reduced-motion users.
 */
export function DustMotes({ count = 70 }: { count?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    // Where the light pools: the arch sits higher/right in the landscape art,
    // centred and lower in the portrait art.
    const stackMq = window.matchMedia(STACK_MQ);
    let fx = 0.6;
    let fy = 0.35;

    // Pre-rendered soft sprite — far cheaper than shadowBlur per particle.
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 32;
    const sctx = sprite.getContext("2d")!;
    const g = sctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, "rgba(255,214,160,1)");
    g.addColorStop(0.35, "rgba(255,170,95,0.45)");
    g.addColorStop(1, "rgba(255,150,70,0)");
    sctx.fillStyle = g;
    sctx.fillRect(0, 0, 32, 32);

    type Mote = { x: number; y: number; r: number; vx: number; vy: number; a: number; p: number; s: number };
    let motes: Mote[] = [];

    const seed = () => {
      motes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.5 + Math.random() * 4.5,
        vx: (Math.random() - 0.5) * 0.12,
        vy: -(0.05 + Math.random() * 0.22),
        a: 0.15 + Math.random() * 0.55,
        p: Math.random() * Math.PI * 2,
        s: 0.004 + Math.random() * 0.012,
      }));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      [fx, fy] = stackMq.matches ? [0.52, 0.5] : [0.6, 0.35];
      seed();
    };

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (const m of motes) {
        m.p += m.s;
        m.x += m.vx + Math.sin(m.p) * 0.15;
        m.y += m.vy;
        if (m.y < -10) {
          m.y = h + 10;
          m.x = Math.random() * w;
        }
        // brighter near the arch (upper-centre), fainter toward edges
        const focus = 1 - Math.min(1, Math.hypot((m.x - w * fx) / (w * 0.55), (m.y - h * fy) / (h * 0.6)));
        ctx.globalAlpha = m.a * (0.25 + 0.75 * focus) * (0.6 + 0.4 * Math.sin(m.p * 2));
        const d = m.r * 2;
        ctx.drawImage(sprite, m.x - m.r, m.y - m.r, d, d);
      }
    };

    resize();
    tick();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);
    const onVis = () => (visible = !document.hidden);
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [count]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}
