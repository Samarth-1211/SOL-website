import type { Metadata } from "next";
import { RampExperience } from "@/components/ramp/RampExperience";
import type { RampLook } from "@/components/ramp/types";
import { ProductGridSection } from "@/components/home/ProductSections";
import { formatPrice, getCategory, getProduct, productHref, type Product } from "@/data/catalog";
import { rampLooks } from "@/data/home";
import { existing, withImages } from "@/lib/images";

export const metadata: Metadata = {
  title: "The Ramp — 3D Lookbook",
  description: "Watch this season's S.O.L looks walk the runway in 3D, then shop each piece.",
};

/** A resized, compressed copy from the Next image optimiser — right-sized for a WebGL texture. */
const textureUrl = (src: string) => `/_next/image?url=${encodeURIComponent(src)}&w=828&q=75`;

export default function RampPage() {
  const products = rampLooks
    .map(getProduct)
    .filter((p): p is Product => Boolean(p))
    .map(withImages);

  const looks: RampLook[] = products.map((p) => ({
    slug: p.slug,
    name: p.name,
    href: productHref(p),
    price: formatPrice(p.price),
    category: getCategory(p.category)?.label ?? "",
    colours: p.colours,
    image: p.images[0] ? textureUrl(p.images[0]) : undefined,
    back: p.images[1] ? textureUrl(p.images[1]) : undefined,
    model: existing(p.model),
  }));

  return (
    <main>
      <RampExperience looks={looks} />
      <ProductGridSection title="Shop the looks" subtitle="Every piece from the ramp" href="/shop/new-in" products={products} />
    </main>
  );
}
