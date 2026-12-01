"use client";

import Link from "next/link";
import clsx from "clsx";
import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { formatPrice, type Product } from "@/data/home";
import { ProductArt } from "./ProductArt";
import { PlusIcon } from "@/components/icons/UiIcons";

/**
 * Product tile with a 3D pointer tilt, a specular glare that tracks the
 * cursor, colour dots and a quick-add chip.
 */
export function ProductCard({ product, index, className }: { product: Product; index: number; className?: string }) {
  const card = useRef<HTMLDivElement>(null);
  const glare = useRef<HTMLSpanElement>(null);

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !card.current) return;
    const r = card.current.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(card.current, { rotateY: nx * 6, rotateX: -ny * 6, duration: 0.6, ease: "power3.out" });
    glare.current?.style.setProperty("--gx", `${(nx + 0.5) * 100}%`);
    glare.current?.style.setProperty("--gy", `${(ny + 0.5) * 100}%`);
  };
  const onLeave = () => {
    if (card.current) gsap.to(card.current, { rotateX: 0, rotateY: 0, duration: 1.1, ease: "elastic.out(1, 0.5)" });
  };

  return (
    <article className={clsx("group [perspective:1100px]", className)} onPointerMove={onMove} onPointerLeave={onLeave}>
      <div ref={card} className="relative [transform-style:preserve-3d] will-change-transform">
        <div className="relative [transform-style:preserve-3d]">
        <Link href={product.href} className="block" tabIndex={-1} aria-hidden="true">
          <div className="relative overflow-hidden rounded-[4px]">
            <ProductArt icon={product.icon} swatch={product.swatch} alt={product.name} image={product.image} className="aspect-[4/5]" />
            <span
              ref={glare}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_35%_at_var(--gx,50%)_var(--gy,0%),rgba(255,255,255,0.25),transparent_70%)] opacity-0 mix-blend-overlay transition-opacity duration-500 group-hover:opacity-100"
            />
            {/* index + tag */}
            <span className="absolute top-4 left-5 font-grotesk text-[11px] font-medium tracking-[0.2em] text-paper/80 mix-blend-difference">
              {String(index + 1).padStart(2, "0")}
            </span>
            {product.tag && (
              <span
                className={clsx(
                  "absolute top-3.5 right-4 px-2.5 py-1 font-grotesk text-[10px] font-semibold tracking-[0.18em] uppercase",
                  product.tag === "New" && "bg-paper text-night",
                  product.tag === "Few Left" && "bg-night text-paper",
                  product.tag === "Members" && "border border-paper/70 text-paper backdrop-blur-sm",
                )}
              >
                {product.tag}
              </span>
            )}
          </div>
        </Link>

        {/* quick add — floats in 3D above the card */}
        <button
          type="button"
          aria-label={`Quick add ${product.name}`}
          className="absolute right-4 bottom-4 grid h-11 w-11 place-items-center rounded-[2px] bg-paper text-night opacity-0 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.4)] transition-[opacity,background-color,scale] duration-500 ease-luxe [transform:translateZ(40px)] group-hover:opacity-100 hover:bg-night hover:text-paper focus-visible:opacity-100 max-lg:opacity-100"
        >
          <PlusIcon className="h-5 w-5" />
        </button>
        </div>

        <div className="mt-4 flex items-start justify-between gap-4 px-1">
          <div>
            <p className="font-sans text-[10.5px] font-semibold tracking-[0.22em] text-ash uppercase">{product.category}</p>
            <h3 className="mt-1.5 font-sans text-[clamp(15px,1.05vw,18px)] leading-snug font-semibold tracking-[-0.01em]">
              <Link href={product.href} className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 ease-luxe group-hover:bg-[length:100%_1px]">
                {product.name}
              </Link>
            </h3>
            <ul className="mt-2.5 flex gap-1.5" aria-label="Colours">
              {product.colors.map((c) => (
                <li key={c} className="h-3 w-3 rounded-full ring-1 ring-night/20 ring-offset-1 ring-offset-transparent" style={{ background: c }} />
              ))}
            </ul>
          </div>
          <p className="shrink-0 font-sans text-[clamp(14px,0.95vw,16px)] font-medium tabular-nums">{formatPrice(product.price)}</p>
        </div>
      </div>
    </article>
  );
}
