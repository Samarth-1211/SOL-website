"use client";

import Link from "next/link";
import Image from "next/image";
import clsx from "clsx";
import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { categories, swatches } from "@/data/home";
import { CategoryIcon } from "@/components/icons/CategoryIcons";
import { ArrowUpRightIcon } from "@/components/icons/UiIcons";

export function CategoryShowcase() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-cat-panel]",
          { clipPath: "inset(100% 0% 0% 0% round 32px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 32px)",
            duration: 1.4,
            stagger: 0.12,
            ease: "expo.inOut",
            scrollTrigger: { trigger: "[data-cat-row]", start: "top 80%" },
          },
        );
        gsap.from("[data-cat-head] > *", {
          y: 50,
          opacity: 0,
          duration: 1,
          stagger: 0.08,
          scrollTrigger: { trigger: root.current, start: "top 75%" },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const spot = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <section ref={root} data-theme="light" aria-labelledby="cat-title" className="bg-paper px-gutter py-[clamp(90px,14vh,180px)]">
      <div data-cat-head className="mb-[clamp(36px,6vh,72px)] flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="font-grotesk text-[11px] font-medium tracking-[0.24em] text-night uppercase">
            <span className="text-stone">03</span>&nbsp;&nbsp;&nbsp;Departments
          </p>
          <h2 id="cat-title" className="mt-5 font-poster text-[clamp(48px,6vw,116px)] text-night">
            Shop by <span className="accent-serif text-stone">category</span>
          </h2>
        </div>
        <p className="max-w-[32ch] font-sans text-[clamp(15px,1.02vw,17px)] leading-[1.7] text-ash">
          Three departments, one wardrobe. Every piece is designed to work with the rest.
        </p>
      </div>

      <div data-cat-row className="flex flex-col gap-4 lg:h-[min(74vh,760px)] lg:flex-row" onPointerLeave={() => setActive(0)}>
        {categories.map((c, i) => {
          const [from, to] = swatches[c.swatch];
          const open = active === i;
          return (
            <Link
              key={c.href}
              href={c.href}
              data-cat-panel
              data-cursor="Explore"
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onPointerMove={spot}
              className={clsx(
                "group @container relative isolate flex min-h-[440px] flex-col justify-between overflow-hidden rounded-[4px] p-[clamp(22px,2.2vw,40px)] text-paper",
                "transition-[flex-grow] duration-[900ms] ease-luxe lg:min-h-0 lg:basis-0",
                open ? "lg:grow-[2.6]" : "lg:grow",
              )}
              style={{ backgroundImage: `linear-gradient(160deg, ${from}, ${to})` }}
            >
              {c.image && (
                <>
                  <Image
                    src={c.image}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    className="-z-20 object-cover transition-transform duration-[1600ms] ease-luxe group-hover:scale-105"
                  />
                  <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgba(11,11,12,0.75),rgba(11,11,12,0.1)_60%)]" />
                </>
              )}
              {/* spotlight */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(420px_circle_at_var(--mx,50%)_var(--my,50%),rgba(255,255,255,0.12),transparent_60%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              />
              {/* pictogram */}
              <CategoryIcon
                name={c.icon}
                strokeWidth={0.5}
                className={clsx(
                  "pointer-events-none absolute -right-[8%] -bottom-[10%] -z-10 h-[86%] w-auto text-paper/15 transition-[transform,color] duration-[1200ms] ease-luxe",
                  c.image && "hidden",
                  open ? "lg:scale-105 lg:text-paper/25" : "lg:scale-95",
                )}
              />

              <div className="flex items-start justify-between">
                <span className="font-grotesk text-[11px] font-medium tracking-[0.24em] uppercase">0{i + 1}</span>
                <span className="grid h-12 w-12 place-items-center rounded-full border border-paper/40 transition-[transform,background-color,color] duration-700 ease-luxe group-hover:rotate-45 group-hover:bg-paper group-hover:text-night">
                  <ArrowUpRightIcon className="h-5 w-5" />
                </span>
              </div>

              <div>
                <p className="mb-3 font-grotesk text-[11px] font-medium tracking-[0.24em] uppercase opacity-70">{c.count}</p>
                <h3 className="font-poster text-[clamp(26px,11cqw,104px)] whitespace-nowrap">{c.title}</h3>
                <p
                  className={clsx(
                    "mt-3 max-w-[30ch] font-sans text-[15px] leading-[1.6] text-paper/75 transition-[opacity,transform] duration-700 ease-luxe",
                    open ? "lg:translate-y-0 lg:opacity-100" : "lg:translate-y-4 lg:opacity-0",
                  )}
                >
                  {c.blurb}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
