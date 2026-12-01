import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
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
