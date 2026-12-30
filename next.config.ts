import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  turbopack: {
    resolveAlias: {
      "@tanstack/react-router": "./src/lib/router-shim.tsx",
      "@tanstack/react-start": "./src/lib/start-shim.ts",
    },
  },
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      "@tanstack/react-router": path.resolve(process.cwd(), "src/lib/router-shim.tsx"),
      "@tanstack/react-start": path.resolve(process.cwd(), "src/lib/start-shim.ts"),
    };
    return config;
  },
};

export default nextConfig;
