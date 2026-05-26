import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "shoofdirect.co.nz",
      },
    ],
  },
};

export default nextConfig;
