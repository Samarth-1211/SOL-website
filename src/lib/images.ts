import { existsSync } from "node:fs";
import path from "node:path";
import type { Product } from "@/data/catalog";

/**
 * Server-only helpers that drop image paths whose file isn't in /public yet,
 * so the UI can show a placeholder instead of a broken image. Drop a file in
 * with the expected name and it appears on the next build / dev refresh.
 */
const PUBLIC_DIR = path.join(process.cwd(), "public");

export function existing(src?: string): string | undefined {
  if (!src) return undefined;
  return existsSync(path.join(PUBLIC_DIR, src)) ? src : undefined;
}

/** A product with only the images that actually exist. */
export function withImages<T extends Pick<Product, "images">>(product: T): T {
  return { ...product, images: product.images.filter((src) => existing(src)) };
}
