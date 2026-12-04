import type { Product } from "@/data/catalog";
import publicFiles from "@/data/public-files.json";

/**
 * Helpers that drop image paths whose file isn't in /public yet, so the UI can
 * show a placeholder instead of a broken image. The file list is generated at
 * build time (scripts/gen-public-manifest.mjs, run by predev/prebuild) because
 * the Cloudflare Workers runtime has no filesystem to check at request time.
 * Drop a file in with the expected name and it appears on the next build / dev start.
 */
const PUBLIC_FILES = new Set<string>(publicFiles);

export function existing(src?: string): string | undefined {
  if (!src) return undefined;
  const key = src.startsWith("/") ? src : `/${src}`;
  return PUBLIC_FILES.has(key) ? src : undefined;
}

/** A product with only the images that actually exist. */
export function withImages<T extends Pick<Product, "images">>(product: T): T {
  return { ...product, images: product.images.filter((src) => existing(src)) };
}
