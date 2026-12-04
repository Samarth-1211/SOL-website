import { Hero } from "@/components/home/Hero";
import { BrandStory } from "@/components/home/BrandStory";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { ProductGridSection, ProductRailSection } from "@/components/home/ProductSections";
import { EditorialSplit } from "@/components/home/Editorial";
import { FootwearEdit } from "@/components/home/FootwearEdit";
import { Services } from "@/components/home/Services";
import { RampTeaser } from "@/components/home/RampTeaser";
import { VisitStore } from "@/components/home/VisitStore";
import { ContactSection } from "@/components/home/ContactSection";
import { bestsellers, categories, getProduct, newIn, products, type Product } from "@/data/catalog";
import { capEdit } from "@/data/home";
import { withImages } from "@/lib/images";

/**
 * Home — lifestyle hero → brand promise → categories → new in →
 * editorial → sneaker edit → cap edit → bestsellers → ramp → services → visit the store → contact.
 */
export default function HomePage() {
  const caps = (capEdit.caps.length ? capEdit.caps.map(getProduct) : products.filter((p) => p.category === "caps"))
    .filter((p): p is Product => Boolean(p))
    .map(withImages);

  return (
    <main>
      <Hero />
      <BrandStory />
      <CategoryGrid />
      <ProductGridSection
        title="New In"
        subtitle="Fresh arrivals for the season"
        href="/shop/new-in"
        products={newIn().slice(0, 8).map(withImages)}
      />
      <EditorialSplit />
      <FootwearEdit />
      {caps.length > 0 && (
        <ProductRailSection title={capEdit.title} subtitle={capEdit.subtitle} href={capEdit.href} products={caps} />
      )}
      <ProductRailSection
        title="Bestsellers"
        subtitle="The pieces customers come back for"
        href="/shop/bestsellers"
        products={bestsellers().map(withImages)}
      />
      <RampTeaser />
      <Services />
      <VisitStore />
      <ContactSection interests={categories.map((c) => c.label)} />
    </main>
  );
}
