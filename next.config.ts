import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  // Lets other devices on the local network load the dev server
  allowedDevOrigins: ["192.168.1.13", "192.168.1.56"],
  cacheComponents: true,
  partialPrefetching: true,
  // English lives at "/", Spanish at "/es"; both are served by app/[lang]
  async rewrites() {
    return [{ source: "/", destination: "/en" }];
  },
  async redirects() {
    return [{ source: "/en", destination: "/", permanent: true }];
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
