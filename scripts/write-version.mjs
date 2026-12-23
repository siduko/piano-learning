// Ghi public/version.json trước khi build; next.config.ts đọc lại cùng giá trị cho phía client.
import { readFileSync, writeFileSync } from "node:fs";

const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const info = {
  version: pkg.version,
  build: process.env.GITHUB_SHA?.slice(0, 12) ?? Date.now().toString(36),
  minVersion: pkg.appMinVersion ?? "0.0.0",
};
writeFileSync("public/version.json", JSON.stringify(info) + "\n");
