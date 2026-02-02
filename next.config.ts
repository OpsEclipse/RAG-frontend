import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Turbopack is the default bundler in Next.js 16
  // It handles module resolution automatically from the project's node_modules
  turbopack: {},
};

export default nextConfig;
