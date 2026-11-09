import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: process.env.FRAMERELAY_E2E === "1" ? ".next-e2e" : ".next",
  output: "standalone",
  poweredByHeader: false,
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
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
