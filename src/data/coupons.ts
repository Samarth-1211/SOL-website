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
