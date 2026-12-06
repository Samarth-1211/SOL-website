import clsx from "clsx";
import { formatPrice, type Product } from "@/data/catalog";

/**
 * A product's price. On sale: the reduced price, the full price struck
 * through, and the percent off — `qty` multiplies both (bag lines).
 */
export function PriceTag({
  product,
  qty = 1,
  className,
  badge = true,
}: {
  product: Pick<Product, "price" | "compareAt" | "discount">;
  qty?: number;
  className?: string;
  /** Show the "−20%" tag next to the prices. */
  badge?: boolean;
}) {
  const { price, compareAt, discount } = product;
  if (!compareAt) return <p className={className}>{formatPrice(price * qty)}</p>;
  return (
    <p className={clsx("flex flex-wrap items-baseline gap-x-2 gap-y-0.5", className)}>
      <span className="text-[#b3261e]">{formatPrice(price * qty)}</span>
      <s className="text-[0.85em] font-normal text-muted">
        <span className="sr-only">Was </span>
        {formatPrice(compareAt * qty)}
      </s>
      {badge && discount ? (
        <span className="text-[0.75em] font-semibold tracking-[0.04em] text-[#b3261e]">−{discount}%</span>
      ) : null}
    </p>
  );
}
