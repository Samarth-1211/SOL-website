"use client";

import dynamic from "next/dynamic";

/*
 * WebGL scenes are client-only and code-split: three.js + R3F load after
 * first paint, so the initial route stays light. Each section keeps a CSS
 * gradient underneath as the fallback / loading state.
 */
export const HeroCanvas = dynamic(() => import("./HeroCanvas"), { ssr: false });
export const ChapterCanvas = dynamic(() => import("./ChapterCanvas"), { ssr: false });
