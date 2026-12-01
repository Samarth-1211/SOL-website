import type { Metadata } from "next";
import { WishlistView } from "@/components/bag/BagView";
import { products } from "@/data/catalog";
import { withImages } from "@/lib/images";

export const metadata: Metadata = { title: "Wishlist" };

export default function WishlistPage() {
  return (
    <main className="container-x pt-8 md:pt-12">
      <h1 className="mb-8 text-[28px] font-semibold tracking-[-0.02em] md:text-[36px]">Wishlist</h1>
      <WishlistView catalog={products.map(withImages)} />
    </main>
  );
}
