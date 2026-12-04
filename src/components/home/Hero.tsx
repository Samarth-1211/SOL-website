import { hero, heroLooks } from "@/data/home";
import { formatPrice, getProduct, productHref } from "@/data/catalog";
import { existing, withImages } from "@/lib/images";
import { HeroCarousel, type ResolvedLook } from "./HeroCarousel";

/**
 * Home hero — "Styled for [a moment of your day]". Each slide is a
 * lifestyle look; its garments are resolved to real products so the
 * image is shoppable (hotspots + "Shop the look" panel). Looks whose image
 * hasn't been added to /public yet are skipped.
 */
export function Hero() {
  const looks: ResolvedLook[] = heroLooks
    .filter((look) => existing(look.image))
    .map((look) => {
      const pieces = look.pieces.flatMap((piece) => {
        const product = getProduct(piece.slug);
        if (!product) return [];
        return [
          {
            ...piece,
            name: product.name,
            colour: product.colours[0]?.name ?? "",
            amount: product.price,
            price: formatPrice(product.price),
            href: productHref(product),
            image: withImages(product).images[0],
            sizes: product.sizes,
          },
        ];
      });
      const total = pieces.reduce((sum, p) => sum + p.amount, 0);
      return { ...look, mobileImage: existing(look.mobileImage), pieces, total: formatPrice(total) };
    });

  if (!looks.length) return null;

  return <HeroCarousel looks={looks} copy={hero} />;
}
