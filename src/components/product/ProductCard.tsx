"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { SmartImage } from "@/components/ui/SmartImage";
import { ArrowRightIcon, TurnIcon } from "@/components/icons/UiIcons";
import { WishlistButton } from "./WishlistButton";
import { PriceTag } from "./PriceTag";
import { productHref, type Product } from "@/data/catalog";

export const CARD_SIZES = "(min-width: 1280px) 23vw, (min-width: 768px) 31vw, 48vw";

/**
 * Listing card. The mannequin "turns" to its back view — on hover with a
 * mouse, or with the turn button on touch screens — as the front orbits
 * away under a passing band of light. Photos are 4:5 (793×992 source).
 * Expects `product.images` already filtered to files that exist.
 */
export function ProductCard({ product, preload }: { product: Product; preload?: boolean }) {
  const [front, back] = product.images;
  const [turned, setTurned] = useState(false);

  return (
    <article className={back ? "m-card group relative" : "z-card group relative"} data-turned={turned || undefined}>
      <Link href={productHref(product)} className="block">
        <div className="relative aspect-[4/5] overflow-hidden bg-placeholder">
          <div className="m-front absolute inset-0">
            <SmartImage src={front} alt={product.name} sizes={CARD_SIZES} preload={preload} label={product.name} />
          </div>
          {back && (
            <>
              <div className="m-back absolute inset-0">
                <Image src={back} alt="" fill sizes={CARD_SIZES} className="object-cover" />
              </div>
              <div aria-hidden="true" className="m-sweep absolute inset-0" />
              <span className="m-chip eyebrow absolute bottom-3 left-3 translate-y-1 bg-white/90 px-2 py-1 text-[10px] opacity-0 transition-all duration-500">
                Back view
              </span>
            </>
          )}
          {!back && front && (
            /* Single-photo products (e.g. footwear): the photo pushes in on the product and a "view" bar rises. */
            <span aria-hidden="true" className="z-bar absolute inset-x-3 bottom-3 flex h-10 items-center justify-between bg-white/92 px-3.5 text-[11px] font-semibold tracking-[0.12em] uppercase backdrop-blur-sm">
              View product
              <ArrowRightIcon className="size-4" />
            </span>
          )}
          {(product.isNew || product.discount) && (
            <span className="absolute top-3 left-3 flex gap-1">
              {product.discount ? (
                <span className="bg-[#b3261e] px-2 py-1 text-[10px] font-semibold tracking-[0.12em] text-white uppercase">
                  {product.discount}% off
                </span>
              ) : null}
              {product.isNew && (
                <span className="bg-white px-2 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase">New</span>
              )}
            </span>
          )}
        </div>
        <div className="mt-3">
          <h3 className="text-[13px] leading-snug md:text-[14px]">{product.name}</h3>
          <PriceTag product={product} badge={false} className="mt-1 text-[13px] font-semibold md:text-[14px]" />
        </div>
        <ul className="mt-2.5 flex items-center gap-1.5" aria-label={`Colour: ${product.colours.map((c) => c.name).join(", ")}`}>
          {product.colours.map((col) => (
            <li
              key={col.name}
              title={col.name}
              className="size-3 rounded-full ring-1 ring-black/15"
              style={{ backgroundColor: col.hex }}
            />
          ))}
        </ul>
      </Link>

      {/* Controls sit over the image, outside the link (no nested interactive elements). */}
      <WishlistButton slug={product.slug} name={product.name} className="absolute top-1.5 right-1.5 rounded-full bg-white/80 backdrop-blur-sm" />
      {back && (
        <button
          type="button"
          onClick={() => setTurned((t) => !t)}
          aria-pressed={turned}
          aria-label={turned ? `Show front of ${product.name}` : `Show back of ${product.name}`}
          className="absolute top-12 right-1.5 inline-flex size-9 items-center justify-center rounded-full bg-white/85 backdrop-blur-sm transition-transform duration-500 [@media(hover:hover)]:hidden"
          style={{ transform: turned ? "rotate(180deg)" : undefined }}
        >
          <TurnIcon className="size-[18px]" />
        </button>
      )}
    </article>
  );
}
