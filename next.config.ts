import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    serverActions: {
      allowedOrigins: ["localhost:3000", "*.freebuff.site", "*.agent37.app"],
    },
  },
};

export default nextConfig;
