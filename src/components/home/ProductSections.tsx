import { ProductCard } from "@/components/product/ProductCard";
import { SectionHeader } from "./SectionHeader";
import { Rail } from "./RailControls";
import type { Product } from "@/data/catalog";

/** Simple product grid — 2 columns on phones, 4 on desktop. */
export function ProductGridSection({
  title,
  subtitle,
  href,
  products,
}: {
  title: string;
  subtitle?: string;
  href: string;
  products: Product[];
}) {
  return (
    <section className="container-x pt-14 md:pt-20">
      <SectionHeader title={title} subtitle={subtitle} href={href} />
      <ul data-reveal-stagger className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-4 xl:grid-cols-4">
        {products.map((p) => (
          <li key={p.slug}>
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Horizontally scrolling product rail with arrows. */
export function ProductRailSection({
  title,
  subtitle,
  href,
  products,
}: {
  title: string;
  subtitle?: string;
  href: string;
  products: Product[];
}) {
  return (
    <section className="container-x pt-14 md:pt-20">
      <Rail title={title} subtitle={subtitle} href={href}>
        {products.map((p) => (
          <li key={p.slug}>
            <ProductCard product={p} />
          </li>
        ))}
      </Rail>
    </section>
  );
}
