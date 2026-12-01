"use client";

import Link from "next/link";
import clsx from "clsx";
import { useState } from "react";
import { useBag } from "@/components/bag/BagProvider";
import { WishlistButton } from "./WishlistButton";
import { FREE_SHIPPING_FROM, formatPrice, type Product } from "@/data/catalog";
import { ReturnIcon, TruckIcon } from "@/components/icons/UiIcons";

export function BuyBox({ product }: { product: Product }) {
  const { add } = useBag();
  const [colour, setColour] = useState(product.colours[0]?.name ?? "");
  const oneSize = product.sizes.length === 1;
  const [size, setSize] = useState<string | null>(oneSize ? product.sizes[0] : null);
  const [error, setError] = useState(false);

  const addToBag = () => {
    if (!size) {
      setError(true);
      return;
    }
    add({ slug: product.slug, size, colour });
  };

  return (
    <div>
      <h1 className="text-[22px] leading-snug font-semibold tracking-[-0.01em] md:text-[26px]">{product.name}</h1>
      <p className="mt-2 text-[18px] font-semibold">{formatPrice(product.price)}</p>
      <p className="mt-1 text-[12px] text-muted">Inclusive of all taxes</p>

      {/* Colour */}
      <fieldset className="mt-8">
        <legend className="text-[13px]">
          Colour: <span className="font-semibold">{colour}</span>
        </legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {product.colours.map((c) => (
            <button
              key={c.name}
              type="button"
              onClick={() => setColour(c.name)}
              aria-pressed={colour === c.name}
              aria-label={c.name}
              title={c.name}
              className={clsx(
                "flex size-10 items-center justify-center rounded-full border transition-colors",
                colour === c.name ? "border-ink" : "border-transparent hover:border-line",
              )}
            >
              <span className="size-7 rounded-full ring-1 ring-black/15" style={{ backgroundColor: c.hex }} />
            </button>
          ))}
        </div>
      </fieldset>

      {/* Size */}
      {!oneSize && (
        <fieldset className="mt-7">
          <div className="flex items-center justify-between">
            <legend className="text-[13px]">
              Size: <span className="font-semibold">{size ?? "Select a size"}</span>
            </legend>
            <Link href="/help/size-guide" className="text-[13px] underline underline-offset-2 hover:no-underline">
              Size guide
            </Link>
          </div>
          <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5 md:grid-cols-4 xl:grid-cols-5">
            {product.sizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setSize(s);
                  setError(false);
                }}
                aria-pressed={size === s}
                className={clsx(
                  "h-11 border text-[13px] transition-colors",
                  size === s ? "border-ink bg-ink text-white" : "border-line hover:border-ink",
                )}
              >
                {s}
              </button>
            ))}
          </div>
          {error && (
            <p role="alert" className="mt-3 text-[13px] font-medium text-[#a1291f]">
              Please select a size.
            </p>
          )}
        </fieldset>
      )}

      {/* Actions */}
      <div className="mt-7 flex gap-2">
        <button
          type="button"
          onClick={addToBag}
          className="h-13 flex-1 bg-ink text-[13px] font-semibold tracking-[0.08em] text-white uppercase transition-colors hover:bg-black/80"
        >
          Add to bag
        </button>
        <WishlistButton slug={product.slug} name={product.name} className="size-13 border border-line hover:border-ink" />
      </div>

      <ul className="mt-6 space-y-3 text-[13px]">
        <li className="flex items-center gap-3">
          <TruckIcon className="size-5 shrink-0" />
          Free delivery on orders over {formatPrice(FREE_SHIPPING_FROM)}
        </li>
        <li className="flex items-center gap-3">
          <ReturnIcon className="size-5 shrink-0" />
          Free returns within 30 days
        </li>
      </ul>
    </div>
  );
}
