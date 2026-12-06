/**
 * Coupon codes accepted at checkout. `percent` comes off the whole bill.
 * Orders are confirmed by hand on WhatsApp, so a client-side list is enough
 * for now — the code and the discount travel in the order message.
 */
export const coupons: Record<string, { percent: number; label: string }> = {
  SOL20: { percent: 20, label: "20% off your order" },
};

export type AppliedCoupon = { code: string; percent: number; label: string };

export function findCoupon(input: string): AppliedCoupon | null {
  const code = input.trim().toUpperCase();
  const c = coupons[code];
  return c ? { code, ...c } : null;
}

export const discountFor = (subtotal: number, coupon: AppliedCoupon | null) =>
  coupon ? Math.round((subtotal * coupon.percent) / 100) : 0;

/**
 * The part of the bill a coupon can come off: full-price items only.
 * Sale items already carry their own discount, so codes don't stack on them.
 */
export const couponBase = (items: { line: { qty: number }; product: { price: number; compareAt?: number } }[]) =>
  items.reduce((sum, { line, product }) => (product.compareAt ? sum : sum + product.price * line.qty), 0);
