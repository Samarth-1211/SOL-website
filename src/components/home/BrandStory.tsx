import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons/UiIcons";
import { brandStory } from "@/data/home";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * "Soul of Lifestyle" — the brand promise straight after the hero. The
 * statement lights up word by word as it scrolls through; three pillars
 * (styling partner · premium quality · built around your life) follow.
 */
export function BrandStory() {
  return (
    <section aria-labelledby="brand-story" className="container-x py-20 md:py-28 xl:py-36">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] lg:gap-16">
        <p id="brand-story" data-reveal className="eyebrow flex items-center gap-3 self-start text-ink/70 lg:pt-5">
          <span className="block h-px w-8 bg-ink/40" aria-hidden="true" />
          {brandStory.kicker}
        </p>
        <div>
          <p
            data-scrub-words
            className="max-w-[24ch] text-[30px] leading-[1.12] font-medium tracking-[-0.03em] text-balance md:text-[46px] xl:text-[60px]"
          >
            {brandStory.statement}
          </p>
          <Link
            href={brandStory.cta.href}
            data-reveal
            className="group mt-10 inline-flex items-center gap-3 text-[13px] font-semibold tracking-[0.08em] uppercase"
          >
            <span className="link-underline pb-1">{brandStory.cta.label}</span>
            <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>

      <ol data-reveal-stagger className="mt-16 grid gap-px border-y border-line bg-line md:mt-24 md:grid-cols-3">
        {brandStory.pillars.map((pillar, i) => (
          <li key={pillar.title} className="bg-white py-8 md:px-8 md:py-10 md:first:pl-0 md:last:pr-0">
            <span className="text-[12px] font-semibold tracking-[0.14em] text-muted tabular-nums">{pad(i + 1)}</span>
            <h3 className="mt-5 text-[20px] font-semibold tracking-[-0.01em] md:text-[22px]">{pillar.title}</h3>
            <p className="mt-3 max-w-[38ch] text-[14px] leading-relaxed text-ink/70 md:text-[15px]">{pillar.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
