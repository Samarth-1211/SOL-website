import Link from "next/link";
import { getImageProps } from "next/image";
import clsx from "clsx";
import { SmartImage } from "@/components/ui/SmartImage";
import { ButtonLink } from "@/components/ui/Button";
import { campaign, editorials } from "@/data/home";
import { existing } from "@/lib/images";

/** Two large editorial tiles, copy underneath (works with any photo). */
export function EditorialSplit() {
  return (
    <section className="container-x pt-14 md:pt-24">
      <div className="grid gap-10 md:grid-cols-2 md:gap-4">
        {editorials.map((e) => (
          <Link key={e.title} href={e.cta.href} className="group block">
            <div data-reveal-image className="relative aspect-[4/5] overflow-hidden bg-placeholder">
              <SmartImage
                src={existing(e.image)}
                alt={e.title}
                label={e.title}
                sizes="(min-width: 768px) 50vw, 100vw"
                className="transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.03]"
              />
            </div>
            <div data-reveal className="mt-5">
              <p className="eyebrow text-muted">{e.kicker}</p>
              <h2 className="mt-2 text-[22px] font-semibold tracking-[-0.01em] md:text-[26px]">{e.title}</h2>
              <p className="mt-2 max-w-md text-[14px] leading-relaxed text-muted md:text-[15px]">{e.body}</p>
              <span className="mt-4 inline-block text-[13px] font-semibold tracking-wide">
                <span className="link-underline pb-0.5">{e.cta.label}</span> →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

/** Full-width banner with copy over the photo (falls back to a sand panel). */
export function CampaignBanner() {
  const desktop = existing(campaign.image.desktop);
  const mobile = existing(campaign.image.mobile) ?? desktop;
  const hasImage = Boolean(desktop || mobile);

  let picture: React.ReactNode = null;
  if (hasImage) {
    const common = { alt: campaign.title, sizes: "100vw", quality: 90 };
    const d = desktop ? getImageProps({ ...common, src: desktop, width: 2400, height: 1030 }).props : null;
    const m = getImageProps({ ...common, src: (mobile ?? desktop)!, width: 1200, height: 1500 }).props;
    const { srcSet: mobileSet, ...rest } = m;
    picture = (
      <div data-parallax="10" className="absolute inset-0">
        <picture>
          {d && <source media="(min-width: 768px)" srcSet={d.srcSet} />}
          <img {...rest} alt={campaign.title} srcSet={mobileSet} className="absolute inset-0 size-full object-cover" />
        </picture>
      </div>
    );
  }

  return (
    <section className="pt-14 md:pt-24">
      <div
        className={clsx(
          "relative flex aspect-[4/5] items-end overflow-hidden md:aspect-[21/9] md:items-center",
          hasImage ? "bg-ink text-white" : "bg-sand text-ink",
        )}
      >
        {picture}
        {hasImage && <div aria-hidden="true" className="absolute inset-0 bg-black/30" />}
        <div className="container-x relative pb-10 md:pb-0">
          <div data-reveal className="max-w-md">
            <p className={clsx("eyebrow", hasImage ? "text-white/80" : "text-muted")}>{campaign.kicker}</p>
            <h2 className="mt-3 text-[30px] leading-[1.1] font-semibold tracking-[-0.02em] md:text-[44px]">{campaign.title}</h2>
            <p className={clsx("mt-3 text-[15px] leading-relaxed", hasImage ? "text-white/85" : "text-muted")}>{campaign.body}</p>
            <ButtonLink href={campaign.cta.href} variant={hasImage ? "light" : "solid"} className="mt-7">
              {campaign.cta.label}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
