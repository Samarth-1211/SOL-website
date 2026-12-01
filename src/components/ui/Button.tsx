import Link from "next/link";
import clsx from "clsx";
import type { ComponentProps } from "react";

type Variant = "solid" | "outline" | "light" | "light-outline";

const variants: Record<Variant, string> = {
  solid: "bg-ink text-white hover:bg-black/80",
  outline: "border border-ink text-ink hover:bg-ink hover:text-white",
  light: "bg-white text-ink hover:bg-white/85",
  "light-outline": "border border-white text-white hover:bg-white hover:text-ink",
};

export const buttonClass = (variant: Variant = "solid", className?: string) =>
  clsx(
    "inline-flex h-12 items-center justify-center px-7 text-[13px] font-semibold tracking-[0.06em] uppercase transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-40",
    variants[variant],
    className,
  );

export function ButtonLink({
  variant,
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={buttonClass(variant, className)} {...props} />;
}
