"use client";

import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { useState } from "react";
import { SolMark } from "@/components/brand/SolMark";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons/UiIcons";
import type { categoryCopy } from "@/data/home";

export type CategoryEntry = {
  slug: string;
  label: string;
  href: string;
  image?: string;
  count: number;
  from?: string;
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Editorial category index. Desktop: big hairline-ruled list on the right,
 * a sticky preview on the left that wipes to the hovered/focused
 * category's photo. Phones: the same list with a thumbnail per row.
 */
export function CategoryIndex({ entries, copy }: { entries: CategoryEntry[]; copy: typeof categoryCopy }) {
  const [active, setActive] = useState(0);
  const current = entries[active];

  return (
    <section aria-labelledby="shop-by-category" className="bg-sand">
      <div className="container-x py-20 md:py-28 xl:py-32">
        {/* Header */}
        <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <p data-reveal className="eyebrow flex items-center gap-3 self-start text-ink/70 lg:pt-4">
            <span className="block h-px w-8 bg-ink/40" aria-hidden="true" />
            {copy.kicker}
          </p>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h2
                id="shop-by-category"
                data-reveal-text
                className="text-[34px] leading-[1.02] font-semibold tracking-[-0.035em] md:text-[48px] xl:text-[56px]"
              >
                {copy.title}
              </h2>
              <p data-reveal className="mt-4 max-w-[30rem] text-[15px] leading-relaxed text-ink/65">
                {copy.body}
              </p>
            </div>
            <Link
              href={copy.cta.href}
              data-reveal
              className="group inline-flex shrink-0 items-center gap-3 text-[13px] font-semibold tracking-[0.08em] uppercase"
            >
              <span className="link-underline pb-1">{copy.cta.label}</span>
              <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        <div className="mt-12 grid gap-16 md:mt-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          {/* Sticky preview (desktop) */}
          <div className="hidden lg:block">
            <div className="sticky top-24">
              <Link
                href={current.href}
                tabIndex={-1}
                aria-hidden="true"
                data-reveal-image
                className="group relative block aspect-[4/5] overflow-hidden bg-sand-2"
              >
                <div className="absolute inset-0">
                  {entries.map((e, i) => (
                    <div
                      key={e.slug}
                      className={clsx("cat-layer absolute inset-0 overflow-hidden", i === active && "is-active")}
                    >
                      {e.image ? (
                        <Image
                          src={e.image}
                          alt=""
                          fill
                          sizes="(min-width: 1024px) 38vw, 1px"
                          className="cat-img object-cover"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center bg-placeholder">
                          <SolMark className="h-5 w-auto text-ink/15" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Caption card */}
                <div className="absolute right-5 bottom-5 left-5 z-[3] flex items-center justify-between gap-4 bg-white/95 px-5 py-4 backdrop-blur-sm">
                  <div key={current.slug} className="min-w-0 animate-[fade_0.6s_var(--ease-out-soft)]">
                    <p className="truncate text-[15px] font-semibold tracking-[-0.01em]">{current.label}</p>
                    <p className="mt-0.5 text-[12px] text-muted">
                      {current.count} {current.count === 1 ? "style" : "styles"}
                      {current.from && <> · from {current.from}</>}
                    </p>
                  </div>
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ink text-white transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:rotate-45">
                    <ArrowUpRightIcon className="size-[18px]" />
                  </span>
                </div>
              </Link>
            </div>
          </div>

          {/* Index */}
          <ol data-reveal-stagger className="border-t border-ink/15">
            {entries.map((e, i) => {
              const on = i === active;
              return (
                <li key={e.slug} className="border-b border-ink/15">
                  <Link
                    href={e.href}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    data-active={on || undefined}
                    className="group flex items-center gap-4 py-4 md:gap-6 md:py-5 lg:py-6"
                  >
                    {/* Thumbnail (phones / tablets) */}
                    <span className="relative block h-[72px] w-[58px] shrink-0 overflow-hidden bg-sand-2 lg:hidden">
                      {e.image && <Image src={e.image} alt="" fill sizes="58px" className="object-cover" />}
                    </span>

                    <span className="hidden w-8 shrink-0 text-[12px] font-semibold tracking-[0.14em] text-ink/40 tabular-nums lg:block">
                      {pad(i + 1)}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span
                        className={clsx(
                          "block text-[22px] leading-[1.1] font-semibold tracking-[-0.03em] transition-[color,translate] duration-500 ease-[var(--ease-out-soft)] sm:text-[28px] lg:text-[clamp(30px,3vw,46px)]",
                          on ? "lg:translate-x-3 lg:text-ink" : "lg:text-ink/30",
                        )}
                      >
                        {e.label}
                      </span>
                      <span className="mt-1 block text-[12px] text-muted lg:hidden">
                        {e.count} {e.count === 1 ? "style" : "styles"}
                        {e.from && <> · from {e.from}</>}
                      </span>
                    </span>

                    <span
                      className={clsx(
                        "hidden shrink-0 text-right text-[12px] leading-snug text-muted transition-opacity duration-500 lg:block",
                        on ? "opacity-100" : "opacity-0",
                      )}
                    >
                      {e.count} {e.count === 1 ? "style" : "styles"}
                      {e.from && (
                        <>
                          <br />
                          from {e.from}
                        </>
                      )}
                    </span>

                    <span
                      className={clsx(
                        "flex size-10 shrink-0 items-center justify-center rounded-full border border-ink/15 transition-all duration-500 ease-[var(--ease-out-soft)]",
                        on ? "lg:border-ink lg:bg-ink lg:text-white" : "lg:-translate-x-2 lg:opacity-0",
                      )}
                      aria-hidden="true"
                    >
                      <ArrowRightIcon className="size-4" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
