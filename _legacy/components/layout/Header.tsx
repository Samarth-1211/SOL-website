"use client";

import Link from "next/link";
import clsx from "clsx";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useIntro } from "@/components/providers/IntroProvider";
import { primaryNav } from "@/data/navigation";
import { Logo } from "@/components/ui/Logo";
import { RollText } from "@/components/ui/RollText";
import { BagIcon, CloseIcon, MenuIcon, SearchIcon, UserIcon } from "@/components/icons/UiIcons";
import { SearchOverlay } from "./SearchOverlay";

const iconBtn =
  "group relative grid h-11 w-11 place-items-center transition-opacity duration-500 hover:opacity-60";

export function Header() {
  const root = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const { introDone } = useIntro();
  const lenis = useLenis();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [onDark, setOnDark] = useState(true);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  // Condense after leaving the top; hide on scroll-down, reveal on scroll-up;
  // invert over sections marked data-theme="dark".
  useEffect(() => {
    const probe = () => {
      const y = (root.current?.offsetHeight ?? 80) / 2;
      const hit = document
        .elementsFromPoint(window.innerWidth / 2, y)
        .find((el) => !root.current?.contains(el) && el.closest("[data-theme]"));
      setOnDark(hit?.closest("[data-theme]")?.getAttribute("data-theme") === "dark");
    };
    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        const y = self.scroll();
        setScrolled(y > 40);
        setHidden(y > window.innerHeight * 0.6 && self.direction === 1);
        probe();
      },
    });
    const raf = requestAnimationFrame(probe);
    return () => {
      st.kill();
      cancelAnimationFrame(raf);
    };
  }, []);

  // Intro choreography — waits for the preloader curtain.
  const { contextSafe } = useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.set("[data-h-item]", { yPercent: -60, autoAlpha: 0 });
      gsap.set("[data-h-rule]", { scaleX: 0 });
    },
    { scope: root },
  );

  useEffect(() => {
    if (!introDone) return;
    contextSafe(() => {
      gsap.to("[data-h-item]", {
        yPercent: 0,
        autoAlpha: 1,
        duration: 1.2,
        stagger: 0.06,
        delay: 0.55,
      });
      gsap.to("[data-h-rule]", { scaleX: 1, duration: 1.8, ease: "expo.inOut", delay: 0.35 });
    })();
  }, [introDone, contextSafe]);

  // Mobile menu
  const menuTouched = useRef(false);
  useEffect(() => {
    const el = menuRef.current;
    if (!el) return;
    if (!menuOpen && !menuTouched.current) return; // initial mount — don't touch Lenis
    menuTouched.current = true;
    if (menuOpen) {
      lenis?.stop();
      gsap
        .timeline()
        .set(el, { visibility: "visible" })
        .fromTo(el, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "expo.inOut" })
        .fromTo(
          el.querySelectorAll("[data-m-item]"),
          { yPercent: 110 },
          { yPercent: 0, duration: 1, stagger: 0.06 },
          0.35,
        );
    } else {
      lenis?.start();
      gsap
        .timeline()
        .to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.7, ease: "expo.inOut" })
        .set(el, { visibility: "hidden" });
    }
  }, [menuOpen, lenis]);

  return (
    <>
      <header
        ref={root}
        className={clsx(
          "fixed inset-x-0 top-0 z-50 transition-[transform,background-color,color,backdrop-filter] duration-700 ease-luxe",
          hidden && !menuOpen ? "-translate-y-full" : "translate-y-0",
          onDark && !menuOpen ? "text-paper" : "text-night",
          scrolled && !menuOpen ? (onDark ? "bg-night/70 backdrop-blur-xl" : "bg-paper/80 backdrop-blur-xl") : "bg-transparent",
        )}
      >
        <div className="relative grid h-[var(--header-h)] grid-cols-[1fr_auto_1fr] items-center px-gutter">
          {/* menu toggle — left on mobile / tablet */}
          <div className="col-start-1 row-start-1 flex xl:hidden" data-h-item>
            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((v) => !v)}
              className={clsx(iconBtn, "-ml-2.5")}
            >
              {menuOpen ? <CloseIcon className="h-7 w-7" /> : <MenuIcon className="h-7 w-7" />}
            </button>
          </div>

          {/* logo — centred on mobile / tablet, left on desktop */}
          <div
            data-h-item
            className="col-start-2 row-start-1 justify-self-center xl:col-start-1 xl:justify-self-start"
          >
            <Logo />
          </div>

          <nav aria-label="Primary" className="col-start-2 row-start-1 hidden xl:block">
            <ul className="flex items-center gap-[clamp(28px,4vw,76px)]">
              {primaryNav.map((item) => (
                <li key={item.href} data-h-item>
                  <Link
                    href={item.href}
                    className="group relative block py-2 font-grotesk text-[clamp(11.5px,0.8vw,13.5px)] font-medium tracking-[0.2em] uppercase"
                  >
                    <RollText>{item.label}</RollText>
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-0.5 h-px origin-center scale-x-0 bg-current transition-transform duration-700 ease-luxe group-hover:scale-x-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-start-3 row-start-1 -mr-2.5 flex items-center justify-end gap-0 sm:gap-1 xl:mr-0 xl:gap-3">
            <button type="button" aria-label="Search" aria-expanded={searchOpen} onClick={() => setSearchOpen(true)} className={iconBtn} data-h-item>
              <SearchIcon className="h-6 w-6 transition-transform duration-500 group-hover:scale-110" />
            </button>
            <Link href="/account" aria-label="Account" className={clsx(iconBtn, "hidden md:grid")} data-h-item>
              <UserIcon className="h-6 w-6 transition-transform duration-500 group-hover:scale-110" />
            </Link>
            <button type="button" aria-label="Shopping bag, 0 items" className={iconBtn} data-h-item>
              <BagIcon className="h-6 w-6 transition-transform duration-500 group-hover:scale-110" />
              <span className="absolute top-1 right-0.5 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-stone px-1 font-sans text-[9.5px] leading-none font-bold text-white">
                0
              </span>
            </button>
          </div>

          {/* hairline under the bar, inset like the art direction */}
          <span
            data-h-rule
            aria-hidden="true"
            className={clsx(
              "absolute inset-x-[calc(var(--gutter)*0.66)] bottom-0 hidden h-px origin-center bg-gradient-to-r from-transparent via-current to-transparent transition-opacity duration-700 xl:block",
              scrolled ? "opacity-0" : "opacity-20",
            )}
          />
        </div>
      </header>

      {/* Mobile / tablet menu */}
      <div
        ref={menuRef}
        id="mobile-menu"
        className="invisible fixed inset-0 z-40 flex flex-col justify-between overflow-hidden bg-paper px-gutter pt-[calc(var(--header-h)+6vh)] pb-10 xl:hidden"
        style={{ clipPath: "inset(0% 0% 100% 0%)" }}
      >
                <nav aria-label="Mobile">
          <ul className="space-y-2">
            {primaryNav.map((item, i) => (
              <li key={item.href} className="overflow-hidden">
                <Link
                  data-m-item
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="relative flex items-baseline gap-4 py-1 font-poster text-[clamp(44px,12vw,84px)] text-night"
                >
                  <span className="font-grotesk text-xs tracking-[0.2em] text-stone">0{i + 1}</span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="overflow-hidden">
          <div data-m-item className="relative flex gap-8 font-grotesk text-xs font-bold tracking-[0.2em] text-night/70 uppercase">
            <Link href="/account" onClick={() => setMenuOpen(false)}>Account</Link>
            <Link href="/search" onClick={() => setMenuOpen(false)}>Search</Link>
            <Link href="/stores" onClick={() => setMenuOpen(false)}>Stores</Link>
          </div>
        </div>
      </div>
      <SearchOverlay open={searchOpen} onClose={closeSearch} />
    </>
  );
}
