"use client";

import { useMemo, useState } from "react";
import { ProductCard } from "@/components/product/ProductCard";
import { ChevronDownIcon } from "@/components/icons/UiIcons";
import type { Product } from "@/data/catalog";

const sorts = {
  recommended: "Recommended",
  newest: "Newest",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
} as const;
type Sort = keyof typeof sorts;

export function ListingGrid({ products }: { products: Product[] }) {
  const [sort, setSort] = useState<Sort>("recommended");

  const sorted = useMemo(() => {
    const list = [...products];
    if (sort === "newest") list.sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew));
    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    return list;
  }, [products, sort]);

  return (
    <>
      <div className="flex items-center justify-between border-y border-line py-3">
        <p className="text-[13px] text-muted">
          {products.length} item{products.length === 1 ? "" : "s"}
        </p>
        <label className="relative flex items-center gap-2 text-[13px]">
          <span className="text-muted">Sort by</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="appearance-none bg-transparent pr-6 font-semibold outline-none"
          >
            {Object.entries(sorts).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <ChevronDownIcon className="pointer-events-none absolute right-0 size-4" />
        </label>
      </div>

      {sorted.length ? (
        <ul data-reveal-stagger className="mt-6 grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-4 xl:grid-cols-4">
          {sorted.map((p, i) => (
            <li key={p.slug}>
              <ProductCard product={p} preload={i < 2} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-24 text-center text-[15px] text-muted">New styles are on their way — check back soon.</p>
      )}
    </>
  );
}
