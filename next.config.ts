import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // cacheComponents / partialPrefetching are intentionally OFF. OpenNext on
  // Cloudflare Workers doesn't support Cache Components yet: its staged
  // rendering shares promises across requests, which Workers rejects
  // ("promise was created by a request that has since ended") → every
  // request hangs and returns 1101/500. This site uses none of the APIs
  // (no "use cache", cookies(), headers()); all data is static JSON, so
  // routes still prerender via generateStaticParams. Re-enable only once
  // https://github.com/opennextjs/opennextjs-cloudflare/pull/1318 ships.
  images: {
    // AVIF first, WebP fallback — the hero PNG drops from ~2.2MB to ~150–250KB.
    formats: ["image/avif", "image/webp"],
    // 75 = default for product grids, 90 = editorial / hero imagery.
    qualities: [75, 90],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
