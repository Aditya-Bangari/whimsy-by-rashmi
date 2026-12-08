import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }],
  },
  // Hide the floating dev-tools badge. Dev-only overlay — it never shipped to
  // production anyway, it was just in the way locally.
  devIndicators: false,
};

export default nextConfig;
