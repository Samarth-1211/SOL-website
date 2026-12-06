"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import clsx from "clsx";
import { CheckIcon, CloseIcon, WhatsAppIcon } from "@/components/icons/UiIcons";
import { setScrollLock } from "@/components/motion/Motion";
import { formatPrice, productHref, type Product } from "@/data/catalog";
import { site, whatsappLink } from "@/data/site";
import type { AppliedCoupon } from "@/data/coupons";
import type { BagLine } from "./BagProvider";

export type CheckoutItem = { line: BagLine; product: Product };

type Details = {
  name: string;
  phone: string;
  email: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  pin: string;
  note: string;
};

const EMPTY: Details = { name: "", phone: "", email: "", address1: "", address2: "", city: "Indore", state: "Madhya Pradesh", pin: "", note: "" };
const SAVE_KEY = "sol.checkout.details.v1";

const field =
  "h-12 w-full border border-ink/15 bg-white px-4 text-[14px] outline-none transition-colors placeholder:text-ink/35 focus:border-ink";

/** The WhatsApp message the store receives. */
function orderMessage(items: CheckoutItem[], subtotal: number, discount: number, coupon: AppliedCoupon | null, d: Details) {
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const rows = items.map(({ line, product }, i) =>
    [
      `${i + 1}. *${product.name}*`,
      `   Colour: ${line.colour} · Size: ${line.size} · Qty: ${line.qty}`,
      `   ${product.compareAt ? `~${formatPrice(product.compareAt)}~ ${formatPrice(product.price)} (${product.discount}% off)` : formatPrice(product.price)} × ${line.qty} = *${formatPrice(product.price * line.qty)}*`,
      `   ${origin}${productHref(product)}`,
    ].join("\n"),
  );
  const address = [d.address1, d.address2, `${d.city}, ${d.state} – ${d.pin}`].filter(Boolean).join("\n");
  return [
    `*New order — ${site.name}*`,
    "",
    "*Items*",
    rows.join("\n\n"),
    "",
    `Subtotal: ${formatPrice(subtotal)}`,
    ...(coupon ? [`Coupon: ${coupon.code} (${coupon.percent}% off) − ${formatPrice(discount)}`] : []),
    "Delivery: To be confirmed",
    `*Total: ${formatPrice(subtotal - discount)}* + delivery, if any`,
    "",
    "*Billing & delivery details*",
    `Name: ${d.name}`,
    `Phone: ${d.phone}`,
    `Email: ${d.email}`,
    `Address:\n${address}`,
    ...(d.note ? ["", `*Note:* ${d.note}`] : []),
  ].join("\n");
}

/**
 * Checkout for now: the shopper fills in their billing / delivery details,
 * and "Send details" opens WhatsApp with the whole order — every item with
 * colour, size, quantity and price, the total, and the address — addressed
 * to the store's number, ready to send. Details are remembered on this
 * device for next time.
 */
export function CheckoutDialog({
  onClose,
  items,
  subtotal,
  discount,
  coupon,
  onSent,
}: {
  onClose: () => void;
  items: CheckoutItem[];
  subtotal: number;
  /** Coupon saving, worked out by the bag (full-price items only). */
  discount: number;
  /** Applied coupon, if any. */
  coupon: AppliedCoupon | null;
  /** Called after the shopper chooses to empty the bag. */
  onSent: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  // Mounted only while open (client-side), so saved details can seed the form directly.
  const [details, setDetails] = useState<Details>(() => {
    try {
      const saved = window.localStorage.getItem(SAVE_KEY);
      return saved ? { ...EMPTY, ...(JSON.parse(saved) as Partial<Details>), note: "" } : EMPTY;
    } catch {
      return EMPTY;
    }
  });
  const [sentUrl, setSentUrl] = useState<string | null>(null);
  const total = subtotal - discount;

  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
    setScrollLock(true);
    return () => setScrollLock(false);
  }, []);

  const close = () => onClose();

  const set = (k: keyof Details) => (e: { target: { value: string } }) => setDetails((d) => ({ ...d, [k]: e.target.value }));

  function send(e: FormEvent) {
    e.preventDefault();
    const clean = Object.fromEntries(Object.entries(details).map(([k, v]) => [k, v.trim()])) as Details;
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify({ ...clean, note: "" }));
    } catch {
      /* storage unavailable */
    }
    const url = whatsappLink(orderMessage(items, subtotal, discount, coupon, clean));
    window.open(url, "_blank", "noopener");
    setSentUrl(url);
  }

  return (
    <dialog
      ref={dialog}
      onClose={close}
      onClick={(e) => e.target === dialog.current && dialog.current?.close()}
      aria-labelledby="checkout-title"
      className="checkout-dialog m-0 ml-auto h-dvh max-h-none w-full max-w-[560px] bg-white p-0 text-ink backdrop:bg-black/45"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-line px-5 py-4 md:px-8">
          <div>
            <p className="eyebrow text-muted">Checkout</p>
            <h2 id="checkout-title" className="mt-1 text-[20px] font-semibold tracking-[-0.01em]">
              {sentUrl ? "Almost done" : "Your details"}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label="Close checkout"
            className="inline-flex size-10 items-center justify-center hover:bg-sand"
          >
            <CloseIcon className="size-5" />
          </button>
        </div>

        <div data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain px-5 py-6 md:px-8">
          {sentUrl ? (
            <div role="status" className="py-6">
              <span className="inline-flex size-12 items-center justify-center rounded-full bg-[#25d366] text-white">
                <WhatsAppIcon className="size-6" />
              </span>
              <p className="mt-6 text-[22px] leading-snug font-semibold tracking-[-0.01em]">
                Your order is ready in WhatsApp — just press send.
              </p>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">
                We’ll confirm availability, delivery and payment with you on WhatsApp at {site.phone.display}. If
                WhatsApp didn’t open, use the button below.
              </p>
              <div className="mt-8 grid gap-3">
                <a
                  href={sentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-12 items-center justify-center gap-2 bg-ink text-[13px] font-semibold tracking-[0.08em] text-white uppercase hover:bg-black/80"
                >
                  <WhatsAppIcon className="size-[18px]" /> Open WhatsApp again
                </a>
                <button
                  type="button"
                  onClick={() => {
                    onSent();
                    dialog.current?.close();
                  }}
                  className="inline-flex h-12 items-center justify-center gap-2 border border-ink text-[13px] font-semibold tracking-[0.08em] uppercase hover:bg-ink hover:text-white"
                >
                  <CheckIcon className="size-4" /> I’ve sent it — empty my bag
                </button>
                <button type="button" onClick={() => setSentUrl(null)} className="mt-1 text-[13px] underline underline-offset-4">
                  Edit my details
                </button>
              </div>
            </div>
          ) : (
            <form id="checkout-form" onSubmit={send} className="grid gap-4">
              <section className="bg-sand p-4 text-[13px]">
                <p className="font-semibold">
                  {items.reduce((n, i) => n + i.line.qty, 0)} item(s) · {formatPrice(total)}
                </p>
                <ul className="mt-2 space-y-1 text-ink/70">
                  {items.map(({ line, product }) => (
                    <li key={`${line.slug}-${line.size}-${line.colour}`} className="flex justify-between gap-4">
                      <span className="truncate">
                        {product.name} · {line.size} × {line.qty}
                      </span>
                      <span className="shrink-0">{formatPrice(product.price * line.qty)}</span>
                    </li>
                  ))}
                  {coupon && (
                    <li className="flex justify-between gap-4 border-t border-sand-2 pt-1.5 font-medium text-[#2f7a4b]">
                      <span>
                        Coupon {coupon.code} · {coupon.percent}% off
                      </span>
                      <span className="shrink-0">−{formatPrice(discount)}</span>
                    </li>
                  )}
                </ul>
              </section>

              <p className="eyebrow mt-2 text-muted">Contact</p>
              <Field label="Full name *">
                <input required autoComplete="name" value={details.name} onChange={set("name")} className={field} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Phone number *">
                  <input
                    required
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    pattern="[0-9+\s\-]{10,16}"
                    title="10-digit mobile number"
                    placeholder="+91 98765 43210"
                    value={details.phone}
                    onChange={set("phone")}
                    className={field}
                  />
                </Field>
                <Field label="Email *">
                  <input required type="email" autoComplete="email" value={details.email} onChange={set("email")} className={field} />
                </Field>
              </div>

              <p className="eyebrow mt-2 text-muted">Billing & delivery address</p>
              <Field label="House / flat, building, street *">
                <input required autoComplete="address-line1" value={details.address1} onChange={set("address1")} className={field} />
              </Field>
              <Field label="Area, landmark">
                <input autoComplete="address-line2" value={details.address2} onChange={set("address2")} className={field} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="City *">
                  <input required autoComplete="address-level2" value={details.city} onChange={set("city")} className={field} />
                </Field>
                <Field label="State *">
                  <input required autoComplete="address-level1" value={details.state} onChange={set("state")} className={field} />
                </Field>
                <Field label="PIN code *">
                  <input
                    required
                    inputMode="numeric"
                    autoComplete="postal-code"
                    pattern="[0-9]{6}"
                    title="6-digit PIN code"
                    maxLength={6}
                    value={details.pin}
                    onChange={set("pin")}
                    className={field}
                  />
                </Field>
              </div>
              <Field label="Note for us (optional)">
                <textarea
                  rows={2}
                  value={details.note}
                  onChange={set("note")}
                  placeholder="e.g. call before delivery"
                  className={clsx(field, "h-auto resize-none py-3")}
                />
              </Field>
            </form>
          )}
        </div>

        {!sentUrl && (
          <div className="border-t border-line px-5 py-4 md:px-8">
            <div className="mb-3 flex justify-between text-[15px] font-semibold">
              <span>Total</span>
              <span>
                {discount > 0 && <span className="mr-2 text-[13px] font-normal text-muted line-through">{formatPrice(subtotal)}</span>}
                {formatPrice(total)}
                <span className="ml-1 text-[12px] font-normal text-muted">+ delivery, if any</span>
              </span>
            </div>
            <button
              type="submit"
              form="checkout-form"
              className="inline-flex h-12 w-full items-center justify-center gap-2 bg-ink text-[13px] font-semibold tracking-[0.08em] text-white uppercase transition-colors hover:bg-black/80"
            >
              <WhatsAppIcon className="size-[18px]" /> Send details on WhatsApp
            </button>
            <p className="mt-2.5 text-center text-[12px] text-muted">
              Your order opens in WhatsApp — we confirm and arrange payment with you there.
            </p>
          </div>
        )}
      </div>
    </dialog>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1.5 text-[13px] font-medium">
      {label}
      {children}
    </label>
  );
}
