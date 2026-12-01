"use client";

import Link from "next/link";
import clsx from "clsx";
import { useRef } from "react";
import { useMagnetic } from "@/hooks/useMagnetic";
import { ArrowRightIcon } from "@/components/icons/UiIcons";
import { RollText } from "./RollText";

type Props = {
  href: string;
  children: string;
  variant?: "solid" | "outline";
  size?: "block" | "compact";
  className?: string;
};

/**
 * Primary CTA. A fill "wipes" up from the bottom on hover, the label rolls,
 * the arrow slides through, and the whole button is gently magnetic.
 */
export function LuxeButton({ href, children, variant = "solid", size = "block", className }: Props) {
  const ref = useRef<HTMLAnchorElement>(null);
  useMagnetic(ref, 0.22);

  const solid = variant === "solid";

  return (
    <Link
      ref={ref}
      href={href}
      className={clsx(
        "group relative isolate inline-flex h-[clamp(50px,3.3vw,58px)] items-center overflow-hidden",
        size === "block"
          ? "w-full max-w-[330px] justify-between gap-6 px-[clamp(24px,2.2vw,36px)]"
          : "justify-center gap-[clamp(18px,4vw,28px)] px-[clamp(34px,9vw,52px)]",
        "font-sans text-[clamp(11.5px,0.82vw,14px)] font-semibold tracking-[0.2em] uppercase",
        "transition-[color,border-color,box-shadow] duration-700 ease-luxe will-change-transform",
        solid
          ? "bg-cream text-ink shadow-[0_0_0_rgba(255,157,66,0)] hover:shadow-[0_10px_40px_-10px_rgba(255,157,66,0.45)]"
          : "border border-cream/55 text-cream hover:border-gold-soft hover:text-ink",
        className,
      )}
    >
      {/* fill wipe */}
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 origin-bottom scale-y-0 bg-gold-soft transition-transform duration-700 ease-luxe group-hover:scale-y-100"
      />
      <RollText>{children}</RollText>
      <span className="relative flex h-5 w-5 shrink-0 overflow-hidden" aria-hidden="true">
        <ArrowRightIcon className="absolute inset-0 h-5 w-5 transition-transform duration-700 ease-luxe group-hover:translate-x-[140%]" />
        <ArrowRightIcon className="absolute inset-0 h-5 w-5 -translate-x-[140%] transition-transform duration-700 ease-luxe group-hover:translate-x-0" />
      </span>
    </Link>
  );
}
