"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { SolMark } from "@/components/brand/SolMark";
import { primaryNav } from "@/data/navigation";
import { RollText } from "@/components/ui/RollText";

const COLUMNS = [
  { title: "Shop", links: primaryNav },
  {
    title: "Help",
    links: [
      { label: "Shipping", href: "/legal/shipping" },
      { label: "Returns", href: "/legal/returns" },
      { label: "Size guide", href: "/help/size-guide" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "SOL",
    links: [
      { label: "About", href: "/about" },
      { label: "Styling partner", href: "/stylist" },
      { label: "Stores", href: "/stores" },
      { label: "Journal", href: "/journal" },
    ],
  },
  {
    title: "Social",
    links: [
      { label: "Instagram", href: "https://instagram.com" },
      { label: "YouTube", href: "https://youtube.com" },
      { label: "Pinterest", href: "https://pinterest.com" },
    ],
  },
];

export function Footer() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-mark-part]", {
          yPercent: 110,
          duration: 1.3,
          stagger: 0.07,
          ease: "expo.out",
          scrollTrigger: { trigger: "[data-foot-mark]", start: "top 95%" },
        });
        gsap.from("[data-foot-col]", {
          y: 40,
          opacity: 0,
          duration: 1,
          stagger: 0.07,
          scrollTrigger: { trigger: root.current, start: "top 85%" },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <footer ref={root} data-theme="dark" className="relative overflow-hidden bg-night text-paper">
      <div aria-hidden="true" className="mx-[var(--gutter)] h-px bg-paper/10" />
      <div className="px-gutter pt-[clamp(56px,9vh,110px)]">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_2fr]">
          <div data-foot-col>
            <p className="max-w-[16ch] font-poster text-[clamp(34px,3.4vw,62px)]">
              Dressed with <span className="accent-serif text-stone">intent.</span>
            </p>
            <p className="mt-4 max-w-[36ch] font-sans text-[15px] leading-[1.6] font-medium text-paper/60">
              S.O.L — Soul of Lifestyle. Menswear, footwear and accessories for the ones who move first.
            </p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {COLUMNS.map((col) => (
              <div key={col.title} data-foot-col>
                <p className="mb-4 font-grotesk text-[11px] font-semibold tracking-[0.22em] text-stone uppercase">{col.title}</p>
                <ul className="space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        className="group inline-block font-sans text-[14.5px] font-medium text-paper/75 transition-colors duration-300 hover:text-white"
                      >
                        <RollText>{l.label}</RollText>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      </div>

      {/* giant wordmark */}
      <div data-foot-mark className="mt-[clamp(48px,8vh,100px)] overflow-hidden px-gutter">
        <SolMark aria-hidden="true" className="block h-auto w-full text-paper [&_g:nth-child(2)]:text-stone [&_g:nth-child(4)]:text-stone" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 px-gutter py-6 font-sans text-[12.5px] font-medium text-paper/50">
        <p>© S.O.L — Soul of Lifestyle. All rights reserved.</p>
        <div className="flex gap-6">
          <Link href="/legal/privacy" className="hover:text-paper">Privacy</Link>
          <Link href="/legal/terms" className="hover:text-paper">Terms</Link>
        </div>
      </div>
    </footer>
  );
}
