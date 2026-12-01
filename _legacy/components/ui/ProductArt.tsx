import Image, { type StaticImageData } from "next/image";
import clsx from "clsx";
import { CategoryIcon, type CategoryIconName } from "@/components/icons/CategoryIcons";
import { lightSwatches, swatches, type Swatch } from "@/data/home";

type Props = {
  icon: CategoryIconName;
  swatch: Swatch;
  alt: string;
  image?: StaticImageData;
  sizes?: string;
  className?: string;
};

/**
 * Product visual. Real photography when `image` is supplied; otherwise a
 * quiet tonal "studio sweep" with a hairline garment pictogram — a
 * placeholder that already reads like a styled product shot.
 */
export function ProductArt({ icon, swatch, alt, image, sizes = "(min-width: 1024px) 28vw, 80vw", className }: Props) {
  const [from, to] = swatches[swatch];
  const light = lightSwatches.has(swatch);
  return (
    <div
      className={clsx("relative isolate overflow-hidden", className)}
      style={{ backgroundImage: `radial-gradient(110% 85% at 50% 30%, ${from} 0%, ${to} 100%)` }}
    >
      {image ? (
        <Image
          src={image}
          alt={alt}
          fill
          sizes={sizes}
          className="object-cover transition-transform duration-[1400ms] ease-luxe group-hover:scale-[1.04]"
        />
      ) : (
        <>
          {/* studio light pool */}
          <span aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(55%_40%_at_50%_42%,rgba(255,255,255,0.22),transparent_70%)]" />
          {/* floor shadow */}
          <span aria-hidden="true" className="absolute bottom-[15%] left-1/2 h-[5%] w-[42%] -translate-x-1/2 rounded-[50%] bg-black/25 blur-md" />
          <CategoryIcon
            name={icon}
            role="img"
            aria-label={alt}
            strokeWidth={0.6}
            className={clsx(
              "absolute top-1/2 left-1/2 h-[58%] w-[58%] -translate-x-1/2 -translate-y-[56%] transition-transform duration-[1400ms] ease-luxe group-hover:-translate-y-[59%] group-hover:scale-[1.03]",
              light ? "text-night/70" : "text-paper/85",
            )}
          />
        </>
      )}
    </div>
  );
}
