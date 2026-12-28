import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  serverExternalPackages: ["pg", "sharp"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
