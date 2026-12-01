"use client";

import { useRef, type ReactNode } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons/UiIcons";
import { SectionHeader } from "./SectionHeader";

/** A horizontal scroll rail with a section header and prev/next arrows on desktop. */
export function Rail({
  title,
  subtitle,
  href,
  children,
}: {
  title: string;
  subtitle?: string;
  href?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLUListElement>(null);
  const scroll = (dir: 1 | -1) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };
  const arrow = "inline-flex size-10 items-center justify-center border border-line transition-colors hover:border-ink";
  return (
    <>
      <SectionHeader title={title} subtitle={subtitle} href={href}>
        <div className="hidden gap-2 md:flex">
          <button type="button" aria-label={`Previous — ${title}`} onClick={() => scroll(-1)} className={arrow}>
            <ChevronLeftIcon className="size-5" />
          </button>
          <button type="button" aria-label={`Next — ${title}`} onClick={() => scroll(1)} className={arrow}>
            <ChevronRightIcon className="size-5" />
          </button>
        </div>
      </SectionHeader>
      <ul
        ref={ref}
        data-reveal-stagger
        className="rail -mx-4 auto-cols-[46%] scroll-px-4 gap-x-3 px-4 md:scroll-px-0 sm:auto-cols-[31%] md:mx-0 md:px-0 lg:auto-cols-[calc((100%-3*16px)/4)] lg:gap-x-4"
      >
        {children}
      </ul>
    </>
  );
}
