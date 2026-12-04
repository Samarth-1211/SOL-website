"use client";

import clsx from "clsx";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Background music. Plays as soon as the site opens and loops at a low
 * volume, fading in. Browsers block sound until the visitor interacts with
 * the page, so if the first attempt is refused it starts on their first
 * click, tap or key press instead. The header button mutes / unmutes, and
 * the choice is remembered — someone who muted it stays muted next visit.
 * Lives in the header (root layout), so playback carries on across pages.
 */
const SRC = "/audio/sol-music.m4a";
const STORAGE_KEY = "sol-sound";
const VOLUME = 0.25;
const FADE_MS = 1400;

/** On unless the visitor muted it before. */
function readPref(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

function writePref(on: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
  } catch {
    /* storage blocked: preference just isn't remembered */
  }
}

export function SoundToggle({ className }: { className?: string }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const fadeTimer = useRef<number | undefined>(undefined);
  /** Sound wanted (not muted). Playback may still be waiting on a gesture. */
  const [on, setOn] = useState(true);
  const onRef = useRef(true);
  const [unavailable, setUnavailable] = useState(false);

  // A plain timer, not requestAnimationFrame — rAF stalls in background tabs,
  // which would leave the music playing silently at volume 0.
  const fadeTo = useCallback((target: number, then?: () => void) => {
    const el = audio.current;
    if (!el) return;
    window.clearInterval(fadeTimer.current);
    const from = el.volume;
    const start = performance.now();
    fadeTimer.current = window.setInterval(() => {
      const t = Math.min(1, (performance.now() - start) / FADE_MS);
      el.volume = from + (target - from) * t;
      if (t >= 1) {
        window.clearInterval(fadeTimer.current);
        then?.();
      }
    }, 30);
  }, []);

  const start = useCallback(async () => {
    const el = audio.current;
    if (!el) return false;
    if (!el.paused) return true;
    el.volume = 0;
    try {
      await el.play();
    } catch {
      return false; // the browser wants a gesture first
    }
    fadeTo(VOLUME);
    return true;
  }, [fadeTo]);

  const setSound = useCallback(
    (next: boolean) => {
      onRef.current = next;
      setOn(next);
      writePref(next);
      if (next) void start();
      else fadeTo(0, () => audio.current?.pause());
    },
    [fadeTo, start],
  );

  // On open: play right away if allowed, otherwise on the first interaction.
  useEffect(() => {
    const wanted = readPref();
    onRef.current = wanted;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync with the stored preference after hydration
    setOn(wanted);
    if (!wanted) return;

    const events = ["pointerdown", "keydown", "touchend"] as const;
    const cleanup = () => events.forEach((ev) => window.removeEventListener(ev, resume, true));
    const resume = async (e: Event) => {
      // The mute button handles its own click.
      if ((e.target as Element | null)?.closest?.("[data-sound-toggle]")) return cleanup();
      if (!onRef.current || (await start())) cleanup();
    };

    void start().then((ok) => {
      if (!ok) events.forEach((ev) => window.addEventListener(ev, resume, true));
    });
    return cleanup;
  }, [start]);

  // Pause while the tab is hidden; pick up again when it comes back.
  useEffect(() => {
    const onVis = () => {
      const el = audio.current;
      if (!el || !onRef.current) return;
      if (document.hidden) el.pause();
      else void el.play().catch(() => {});
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => () => window.clearInterval(fadeTimer.current), []);

  if (unavailable) return null;

  return (
    <>
      <audio ref={audio} src={SRC} loop preload="auto" onError={() => setUnavailable(true)} />
      <button
        type="button"
        data-sound-toggle
        onClick={() => setSound(!on)}
        aria-pressed={!on}
        aria-label={on ? "Mute music" : "Unmute music"}
        title={on ? "Mute music" : "Unmute music"}
        className={clsx(
          "relative inline-flex size-10 items-center justify-center transition-opacity hover:opacity-60",
          className,
        )}
      >
        <svg
          viewBox="0 0 24 24"
          className="size-[22px]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" />
          {on ? (
            <>
              <path d="M15.5 9.2a4 4 0 0 1 0 5.6" />
              <path d="M18 6.8a7.5 7.5 0 0 1 0 10.4" />
            </>
          ) : (
            <path d="m16 9.5 5 5m0-5-5 5" />
          )}
        </svg>
      </button>
    </>
  );
}
