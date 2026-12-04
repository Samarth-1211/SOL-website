import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons/UiIcons";
import { ButtonLink } from "@/components/ui/Button";
import { getProduct, productHref, type Product } from "@/data/catalog";
import { rampLooks, rampTeaser } from "@/data/home";
import { existing, withImages } from "@/lib/images";
import { RampTeaserVideo } from "./RampTeaserVideo";

/**
 * Home promo for The Ramp — a full-bleed runway scene (video when there is
 * one, otherwise the photo, slowly pushing in), the pitch in an ivory panel,
 * and a strip of the looks currently walking.
 */
export function RampTeaser() {
  const t = rampTeaser;
  const video = { desktop: existing(t.video.desktop), mobile: existing(t.video.mobile) };
  const image = { desktop: existing(t.image.desktop), mobile: existing(t.image.mobile) };
  const looks = rampLooks
    .map(getProduct)
    .filter((p): p is Product => Boolean(p))
    .map(withImages)
    .filter((p) => p.images[0]);
  const strip = t.pieces
    .map(getProduct)
    .filter((p): p is Product => Boolean(p))
    .map(withImages)
    .filter((p) => p.images[0])
    .slice(0, 4);

  return (
    <section aria-labelledby="ramp-teaser" className="pt-14 md:pt-24">
      <div className="relative h-[92svh] max-h-[960px] min-h-[600px] overflow-hidden bg-sand-2">
        {/* Scene */}
        <div aria-hidden="true" className="absolute inset-0">
          {image.desktop && (
            <Image
              src={image.desktop}
              alt=""
              fill
              sizes="100vw"
              className={`ramp-push object-cover ${image.mobile ? "max-md:hidden" : ""}`}
            />
          )}
          {image.mobile && (
            <Image src={image.mobile} alt="" fill sizes="100vw" className="ramp-push object-cover md:hidden" />
          )}
          {(video.desktop || video.mobile) && (
            <RampTeaserVideo desktop={video.desktop} mobile={video.mobile} poster={image.desktop} />
          )}
        </div>
        <p className="sr-only">{t.alt}</p>

        {/* Top bar */}
        <div className="container-x relative z-[1] flex items-start justify-between pt-5 md:pt-8">
          <span className="eyebrow inline-flex items-center gap-2 bg-white/90 px-3 py-2 text-[10px] backdrop-blur-sm">
            <span className="relative flex size-1.5">
              <span className="absolute inset-0 animate-ping rounded-full bg-ink/40" />
              <span className="relative size-1.5 rounded-full bg-ink" />
            </span>
            Now walking · {looks.length} looks
          </span>
          <span className="eyebrow hidden bg-white/90 px-3 py-2 text-[10px] backdrop-blur-sm md:inline-block">
            Scroll to walk · Drag to turn
          </span>
        </div>

        {/* Pitch + looks */}
        <div className="container-x absolute inset-x-0 bottom-0 z-[1] flex flex-col gap-3 pb-5 md:flex-row md:items-end md:justify-between md:pb-10">
          <div data-reveal className="max-w-[460px] bg-canvas/95 p-6 backdrop-blur-md md:p-10">
            <p className="eyebrow text-muted">{t.kicker}</p>
            <h2
              id="ramp-teaser"
              className="mt-3 text-[34px] leading-[1.02] font-semibold tracking-[-0.035em] md:text-[52px]"
            >
              {t.title}
            </h2>
            <p className="mt-4 text-[14px] leading-relaxed text-ink/65 md:text-[15px]">{t.body}</p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              <ButtonLink href={t.cta.href} className="group gap-3">
                {t.cta.label}
                <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
              </ButtonLink>
              <span className="text-[12px] text-muted">Shoppable · 3D · Free to explore</span>
            </div>
          </div>

          {strip.length > 0 && (
            <div data-reveal className="hidden bg-canvas/95 p-4 backdrop-blur-md lg:block">
              <div className="flex items-center justify-between gap-6 px-1 pb-3">
                <p className="eyebrow text-[10px] text-muted">On the ramp</p>
                <Link href={t.cta.href} className="eyebrow link-underline text-[10px]">
                  All {looks.length} looks
                </Link>
              </div>
              <ul className="flex gap-2.5">
                {strip.map((p) => (
                  <li key={p.slug}>
                    <Link href={productHref(p)} className="group block w-[104px]">
                      <span className="relative block aspect-[4/5] overflow-hidden bg-sand">
                        <Image
                          src={p.images[0]}
                          alt=""
                          fill
                          sizes="104px"
                          className="object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.06]"
                        />
                      </span>
                      <span className="mt-1.5 block truncate text-[11px] leading-tight">{p.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
