import { formatPrice, getProduct, products, type Product } from "@/data/catalog";
import { footwearEdit } from "@/data/home";
import { withImages } from "@/lib/images";
import { FootwearShowcase, type Pair } from "./FootwearShowcase";

/** Home footwear showcase — resolves the pairs, then hands off to the interactive stage. */
export function FootwearEdit() {
  const list = footwearEdit.pairs.length
    ? footwearEdit.pairs.map(getProduct).filter((p): p is Product => Boolean(p))
    : products.filter((p) => p.category === "sneakers");

  const pairs: Pair[] = list
    .map(withImages)
    .filter((p) => p.images[0])
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      colour: p.colours.map((c) => c.name).join(" / "),
      price: formatPrice(p.price),
      image: p.images[0],
      isNew: p.isNew,
    }));

  if (!pairs.length) return null;
  return <FootwearShowcase copy={footwearEdit} pairs={pairs} />;
}
