import { categoryCopy, featuredCategories } from "@/data/home";
import { formatPrice, getCategory, products, type Category } from "@/data/catalog";
import { existing } from "@/lib/images";
import { CategoryCarousel } from "./CategoryCarousel";

export type CategoryEntry = {
  slug: string;
  label: string;
  href: string;
  image?: string;
  count: number;
  from?: string;
};

/**
 * "Shop by category" — a full-screen 3D ring of category cards that turns
 * on its own and can be dragged, stepped or jumped to by name.
 */
export function CategoryGrid() {
  const entries: CategoryEntry[] = featuredCategories
    .map(getCategory)
    .filter((c): c is Category => Boolean(c))
    .map((cat) => {
      const items = products.filter((p) => p.category === cat.slug);
      const from = items.length ? Math.min(...items.map((p) => p.price)) : undefined;
      return {
        slug: cat.slug,
        label: cat.label,
        href: `/shop/${cat.department}/${cat.slug}`,
        image: existing(cat.image),
        count: items.length,
        from: from == null ? undefined : formatPrice(from),
      };
    });

  if (!entries.length) return null;
  return <CategoryCarousel entries={entries} copy={categoryCopy} />;
}
