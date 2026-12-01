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
  /**
   * solid / ghost       → for paper (light) sections
   * light / ghost-light → for night (dark) sections
   */
  variant?: "solid" | "light" | "ghost" | "ghost-light";
  size?: "md" | "lg";
  className?: string;
};

const look = {
  solid: { base: "bg-night text-paper", fill: "bg-stone", hover: "" },
  light: { base: "bg-paper text-night", fill: "bg-night", hover: "hover:text-paper" },
  ghost: { base: "border border-night/70 text-night", fill: "bg-night", hover: "hover:text-paper hover:border-night" },
  "ghost-light": { base: "border border-paper/55 text-paper", fill: "bg-paper", hover: "hover:text-night hover:border-paper" },
} as const;

/**
 * Quiet rectangular CTA. A fill wipes up on hover, the label rolls and the
 * arrow slides through; the button is gently magnetic.
 */
export function PulseButton({ href, children, variant = "solid", size = "md", className }: Props) {
  const ref = useRef<HTMLAnchorElement>(null);
  useMagnetic(ref, 0.2);
  const v = look[variant];

  return (
    <Link
      ref={ref}
      href={href}
      className={clsx(
        "group relative isolate inline-flex items-center justify-between overflow-hidden rounded-[2px] will-change-transform",
        "font-grotesk font-semibold tracking-[0.18em] uppercase",
        "transition-[color,border-color] duration-500 ease-luxe",
        size === "lg"
          ? "h-[clamp(54px,3.8vw,62px)] min-w-[clamp(220px,16vw,260px)] gap-8 px-[clamp(22px,1.8vw,30px)] text-[clamp(11.5px,0.8vw,13px)]"
          : "h-[50px] gap-6 px-6 text-[11.5px]",
        v.base,
        v.hover,
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={clsx(
          "absolute inset-0 -z-10 origin-bottom scale-y-0 transition-transform duration-700 ease-luxe group-hover:scale-y-100",
          v.fill,
        )}
      />
      <RollText>{children}</RollText>
      <span className="relative flex h-4 w-4 shrink-0 overflow-hidden" aria-hidden="true">
        <ArrowRightIcon className="absolute inset-0 h-4 w-4 transition-transform duration-700 ease-luxe group-hover:translate-x-[140%]" />
        <ArrowRightIcon className="absolute inset-0 h-4 w-4 -translate-x-[140%] transition-transform duration-700 ease-luxe group-hover:translate-x-0" />
      </span>
    </Link>
  );
}
