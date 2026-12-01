import { Hero } from "@/components/home/Hero";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { ProductGridSection, ProductRailSection } from "@/components/home/ProductSections";
import { CampaignBanner, EditorialSplit } from "@/components/home/Editorial";
import { Services } from "@/components/home/Services";
import { RampTeaser } from "@/components/home/RampTeaser";
import { Newsletter } from "@/components/home/Newsletter";
import { bestsellers, newIn } from "@/data/catalog";
import { withImages } from "@/lib/images";

/**
 * Home — a classic retail flow: campaign → categories → new in →
 * editorial → bestsellers → campaign banner → services → sign-up.
 */
export default function HomePage() {
  return (
    <main>
      <Hero />
      <CategoryGrid />
      <ProductGridSection
        title="New In"
        subtitle="Fresh arrivals for the season"
        href="/shop/new-in"
        products={newIn().slice(0, 8).map(withImages)}
      />
      <EditorialSplit />
      <ProductRailSection
        title="Bestsellers"
        subtitle="The pieces customers come back for"
        href="/shop/bestsellers"
        products={bestsellers().map(withImages)}
      />
      <RampTeaser />
      <CampaignBanner />
      <Services />
      <Newsletter />
    </main>
  );
}
