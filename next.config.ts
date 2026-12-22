import type { NextConfig } from "next";

// Khi deploy lên GitHub Pages (https://<user>.github.io/<repo>/), workflow đặt
// NEXT_PUBLIC_BASE_PATH=/<repo>. Khi dev/local thì để trống.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  assetPrefix: basePath || undefined,
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
