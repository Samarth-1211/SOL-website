"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useBag } from "./BagProvider";
import { CheckoutDialog } from "./CheckoutDialog";
import { AnimatedPrice, CouponBox } from "./Coupon";
import { SmartImage } from "@/components/ui/SmartImage";
import { ButtonLink } from "@/components/ui/Button";
import { MinusIcon, PlusIcon, WhatsAppIcon } from "@/components/icons/UiIcons";
import { ProductCard } from "@/components/product/ProductCard";
import { formatPrice, productHref, type Product } from "@/data/catalog";
import { couponBase, discountFor, findCoupon, type AppliedCoupon } from "@/data/coupons";
import { PriceTag } from "@/components/product/PriceTag";

const COUPON_KEY = "sol.coupon.v1";

export function BagView({ catalog }: { catalog: Product[] }) {
  const { lines, setQty, remove, clear } = useBag();
  const [checkout, setCheckout] = useState(false);
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null);

  // Remember an applied code on this device (re-checked against the current list).
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(COUPON_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setCoupon(findCoupon(saved));
    } catch {
      /* storage unavailable */
    }
  }, []);

  const applyCoupon = (c: AppliedCoupon | null) => {
    setCoupon(c);
    try {
      if (c) window.localStorage.setItem(COUPON_KEY, c.code);
      else window.localStorage.removeItem(COUPON_KEY);
    } catch {
      /* storage unavailable */
    }
  };
  const bySlug = new Map(catalog.map((p) => [p.slug, p]));
  const items = lines
    .map((line, index) => ({ line, index, product: bySlug.get(line.slug) }))
    .filter((x): x is typeof x & { product: Product } => Boolean(x.product));

  const subtotal = items.reduce((sum, { line, product }) => sum + product.price * line.qty, 0);
  const discount = discountFor(couponBase(items), coupon);
  const onSale = items.some(({ product }) => product.compareAt);
  const total = subtotal - discount;

  if (!items.length) {
    return (
      <div className="py-20 text-center">
        <p className="text-[18px] font-semibold">Your bag is empty</p>
        <p className="mt-2 text-[14px] text-muted">Items you add will appear here.</p>
        <ButtonLink href="/shop/new-in" className="mt-8">
          Shop New In
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_380px] lg:gap-16">
      <ul className="divide-y divide-line border-y border-line">
        {items.map(({ line, index, product }) => (
          <li key={`${line.slug}-${line.size}-${line.colour}`} className="flex gap-4 py-5 md:gap-6">
            <Link href={productHref(product)} className="relative aspect-[4/5] w-24 shrink-0 bg-placeholder md:w-32">
              <SmartImage src={product.images[0]} alt={product.name} sizes="128px" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex justify-between gap-4">
                <Link href={productHref(product)} className="text-[14px] font-medium hover:underline md:text-[15px]">
                  {product.name}
                </Link>
                <PriceTag product={product} qty={line.qty} className="shrink-0 justify-end text-right text-[14px] font-semibold md:text-[15px]" />
              </div>
              <p className="mt-1.5 text-[13px] text-muted">
                {line.colour} · Size {line.size}
              </p>
              <div className="mt-auto flex items-center justify-between pt-4">
                <div className="flex items-center border border-line">
                  <button type="button" aria-label="Decrease quantity" onClick={() => setQty(index, line.qty - 1)} className="inline-flex size-9 items-center justify-center">
                    <MinusIcon className="size-4" />
                  </button>
                  <span className="w-8 text-center text-[13px]" aria-live="polite">
                    {line.qty}
                  </span>
                  <button type="button" aria-label="Increase quantity" onClick={() => setQty(index, line.qty + 1)} className="inline-flex size-9 items-center justify-center">
                    <PlusIcon className="size-3.5" />
                  </button>
                </div>
                <button type="button" onClick={() => remove(index)} className="text-[13px] underline underline-offset-2 hover:no-underline">
                  Remove
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside className="h-fit bg-sand p-6 lg:sticky lg:top-[88px]">
        <h2 className="text-[16px] font-semibold">Order summary</h2>
        <dl className="mt-5 space-y-3 text-[14px]">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>
              <AnimatedPrice value={subtotal} />
            </dd>
          </div>
          {coupon && (
            <div key={coupon.code} className="discount-row flex justify-between text-[#2f7a4b]">
              <dt>Discount ({coupon.code} · {coupon.percent}%)</dt>
              <dd className="font-semibold">
                −<AnimatedPrice value={discount} />
              </dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt>Delivery</dt>
            <dd className="text-muted">Confirmed on WhatsApp</dd>
          </div>
          <div className="flex justify-between border-t border-sand-2 pt-3 text-[15px] font-semibold">
            <dt>Total</dt>
            <dd className="text-right">
              {discount > 0 && (
                <span className="mr-2 text-[13px] font-normal text-muted line-through">{formatPrice(subtotal)}</span>
              )}
              <AnimatedPrice value={total} />
            </dd>
          </div>
        </dl>
        <CouponBox coupon={coupon} saving={discount} onApply={applyCoupon} onRemove={() => applyCoupon(null)} />
        {onSale && (
          <p className="mt-2 text-[12px] text-muted">Sale items are already reduced — coupon codes apply to full-price items only.</p>
        )}
        <button
          type="button"
          onClick={() => setCheckout(true)}
          className="mt-6 h-12 w-full bg-ink text-[13px] font-semibold tracking-[0.08em] text-white uppercase transition-colors hover:bg-black/80"
        >
          Checkout
        </button>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[12px] text-muted">
          <WhatsAppIcon className="size-4" /> Order confirmed with you on WhatsApp
        </p>
      </aside>

      {checkout && (
        <CheckoutDialog
          onClose={() => setCheckout(false)}
          items={items.map(({ line, product }) => ({ line, product }))}
          subtotal={subtotal}
          discount={discount}
          coupon={coupon}
          onSent={() => {
            clear();
            applyCoupon(null);
          }}
        />
      )}
    </div>
  );
}

export function WishlistView({ catalog }: { catalog: Product[] }) {
  const { wishlist } = useBag();
  const items = catalog.filter((p) => wishlist.includes(p.slug));
  if (!items.length) {
    return (
      <div className="py-20 text-center">
        <p className="text-[18px] font-semibold">Your wishlist is empty</p>
        <p className="mt-2 text-[14px] text-muted">Tap the heart on any product to save it here.</p>
        <ButtonLink href="/shop" className="mt-8">
          Start shopping
        </ButtonLink>
      </div>
    );
  }
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-4 xl:grid-cols-4">
      {items.map((p) => (
        <li key={p.slug}>
          <ProductCard product={p} />
        </li>
      ))}
    </ul>
  );
}
