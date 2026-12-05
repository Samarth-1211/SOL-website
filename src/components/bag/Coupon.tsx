"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import clsx from "clsx";
import { CheckIcon, CloseIcon } from "@/components/icons/UiIcons";
import { formatPrice } from "@/data/catalog";
import { findCoupon, type AppliedCoupon } from "@/data/coupons";

/** Eases a number from its previous value to the new one (count up / down). */
export function useAnimatedNumber(value: number, duration = 700) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = from.current;
    if (start === value) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      from.current = value;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShown(value);
      return;
    }
    const t0 = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const v = Math.round(start + (value - start) * eased);
      from.current = v;
      setShown(v);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return shown;
}

/** A price that rolls to its new value. */
export function AnimatedPrice({ value, className }: { value: number; className?: string }) {
  return <span className={clsx("tabular-nums", className)}>{formatPrice(useAnimatedNumber(value))}</span>;
}

const TagIcon = (p: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...p}>
    <path d="M3.75 12.6V4.5a.75.75 0 0 1 .75-.75h8.1a1.5 1.5 0 0 1 1.06.44l6.6 6.6a1.5 1.5 0 0 1 0 2.12l-7.6 7.6a1.5 1.5 0 0 1-2.12 0l-6.35-6.35a1.5 1.5 0 0 1-.44-1.06Z" />
    <circle cx="8.25" cy="8.25" r="1.25" />
  </svg>
);

/**
 * "Have a coupon code?" → expands into a code field. A wrong code shakes the
 * field; a right one turns into a ticket with a little burst, and the parent
 * shows the saving rolling in.
 */
export function CouponBox({
  coupon,
  saving,
  onApply,
  onRemove,
}: {
  coupon: AppliedCoupon | null;
  saving: number;
  onApply: (c: AppliedCoupon) => void;
  onRemove: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [shake, setShake] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();

  function apply(e: FormEvent) {
    e.preventDefault();
    if (!code.trim()) {
      setError("Enter a coupon code.");
      setShake((n) => n + 1);
      return;
    }
    const found = findCoupon(code);
    if (!found) {
      setError(`“${code.trim().toUpperCase()}” isn’t a valid code.`);
      setShake((n) => n + 1);
      return;
    }
    setError("");
    setCode("");
    onApply(found);
  }

  if (coupon) {
    return (
      <div className="coupon-applied relative mt-5 overflow-hidden border border-dashed border-[#2f7a4b]/50 bg-[#eef6f0] px-4 py-3.5">
        <span aria-hidden className="coupon-burst" />
        <div className="flex items-center gap-3">
          <span className="coupon-check inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[#2f7a4b] text-white">
            <CheckIcon className="size-4" strokeWidth={2} />
          </span>
          <div className="min-w-0 flex-1" role="status">
            <p className="text-[13px] font-semibold tracking-[0.06em] text-[#1f5a35]">{coupon.code} applied</p>
            <p className="text-[12px] text-[#1f5a35]/80">
              You save <AnimatedPrice value={saving} className="font-semibold" /> · {coupon.label}
            </p>
          </div>
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove coupon ${coupon.code}`}
            className="inline-flex size-8 items-center justify-center text-[#1f5a35]/70 transition-colors hover:bg-[#1f5a35]/10 hover:text-[#1f5a35]"
          >
            <CloseIcon className="size-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-5">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          setOpen((o) => !o);
          if (!open) setTimeout(() => input.current?.focus(), 250);
        }}
        className="group flex w-full items-center gap-2.5 border border-dashed border-ink/30 bg-white/60 px-4 py-3 text-left text-[13px] font-medium transition-colors hover:border-ink hover:bg-white"
      >
        <TagIcon className="size-[18px] transition-transform duration-300 group-hover:-rotate-12" />
        <span className="flex-1">Have a coupon code?</span>
        <span className={clsx("text-[18px] leading-none transition-transform duration-300", open && "rotate-45")}>+</span>
      </button>

      <div id={id} className={clsx("grid transition-[grid-template-rows,opacity] duration-300 ease-out", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
        <form onSubmit={apply} className="min-h-0 overflow-hidden" noValidate>
          <div key={shake} className={clsx("mt-2 flex", shake > 0 && "coupon-shake")}>
            <input
              ref={input}
              value={code}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase());
                if (error) setError("");
              }}
              tabIndex={open ? 0 : -1}
              placeholder="Enter code"
              aria-label="Coupon code"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? `${id}-err` : undefined}
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              className={clsx(
                "h-11 min-w-0 flex-1 border bg-white px-3.5 text-[14px] font-medium tracking-[0.12em] uppercase outline-none transition-colors placeholder:tracking-normal placeholder:normal-case placeholder:text-ink/35",
                error ? "border-[#c8242b]" : "border-ink/15 focus:border-ink",
              )}
            />
            <button
              type="submit"
              tabIndex={open ? 0 : -1}
              className="h-11 shrink-0 bg-ink px-5 text-[12px] font-semibold tracking-[0.1em] text-white uppercase transition-colors hover:bg-black/80"
            >
              Apply
            </button>
          </div>
          <p id={`${id}-err`} aria-live="polite" className={clsx("text-[12px] text-[#c8242b] transition-all", error ? "mt-2 opacity-100" : "h-0 opacity-0")}>
            {error}
          </p>
        </form>
      </div>
    </div>
  );
}
