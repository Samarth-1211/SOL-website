import { getImageProps } from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { hero } from "@/data/home";
import desktopImg from "@/assets/images/hero/showroom.png";
import mobileImg from "@/assets/images/hero/showroom-mobile.png";

/**
 * Full-bleed campaign hero. Art-directed: the landscape showroom on
 * tablets/desktop, the portrait crop on phones.
 */
export function Hero() {
  const common = { alt: "S.O.L showroom — new season menswear on display", sizes: "100vw", quality: 90 };
  const {
    props: { srcSet: desktop },
  } = getImageProps({ ...common, src: desktopImg, placeholder: "empty" });
  const {
    props: { srcSet: mobile, ...rest },
  } = getImageProps({ ...common, src: mobileImg, loading: "eager", fetchPriority: "high", placeholder: "empty" });

  return (
    <section className="relative h-[calc(100svh-100px)] max-h-[900px] min-h-[520px] overflow-hidden bg-[#1a120d] text-white">
      {/* Drifts down slower than the page as the hero scrolls away. */}
      <div data-parallax="8" className="absolute inset-0">
        <picture>
          <source media="(min-width: 768px)" srcSet={desktop} />
          <img {...rest} alt={common.alt} srcSet={mobile} className="absolute inset-0 size-full object-cover object-[50%_75%] md:object-center" />
        </picture>
      </div>

      {/* Legibility scrim — bottom on phones, bottom-left on desktop. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.72),rgba(0,0,0,0.15)_45%,transparent_70%)] md:bg-[linear-gradient(to_top_right,rgba(0,0,0,0.7),rgba(0,0,0,0.2)_45%,transparent_70%)]"
      />

      <div className="container-x relative flex h-full flex-col justify-end pb-10 md:pb-16">
        <div data-intro className="max-w-xl">
          <p className="eyebrow mb-4 text-white/80">{hero.kicker}</p>
          <h1 className="text-[34px] leading-[1.08] font-semibold tracking-[-0.02em] text-balance md:text-[52px] xl:text-[60px]">
            {hero.title}
          </h1>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/85 md:text-[16px]">{hero.body}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={hero.primary.href} variant="light">
              {hero.primary.label}
            </ButtonLink>
            <ButtonLink href={hero.secondary.href} variant="light-outline">
              {hero.secondary.label}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
