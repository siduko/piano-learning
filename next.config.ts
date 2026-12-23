import type { NextConfig } from "next";
import { readFileSync } from "node:fs";
import pkg from "./package.json";

// Khi deploy lên GitHub Pages (https://<user>.github.io/<repo>/), workflow đặt
// NEXT_PUBLIC_BASE_PATH=/<repo>. Khi dev/local thì để trống.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

// scripts/write-version.mjs sinh file này trước khi build; khi dev thì không cần.
function versionInfo(): { version?: string; build?: string } {
  try {
    return JSON.parse(readFileSync("public/version.json", "utf8"));
  } catch {
    return {};
  }
}
const { version, build } = versionInfo();

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_APP_VERSION: version ?? pkg.version,
    NEXT_PUBLIC_APP_BUILD: build ?? "dev",
  },
  output: "export",
  basePath,
  assetPrefix: basePath || undefined,
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
