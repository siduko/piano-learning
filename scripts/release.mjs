#!/usr/bin/env node
// Phát hành: kiểm tra → nâng version → cập nhật CHANGELOG → commit → tag.
//   node scripts/release.mjs <patch|minor|major|x.y.z> [--push] [--dry-run] [--skip-verify]
// Khi đẩy tag, workflow .github/workflows/release.yml sẽ build & tạo GitHub Release.
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const args = process.argv.slice(2);
const bump = args.find((a) => !a.startsWith("--"));
const flag = (n) => args.includes(`--${n}`);
if (!bump) {
  console.error("Cách dùng: node scripts/release.mjs <patch|minor|major|x.y.z> [--push] [--dry-run] [--skip-verify]");
  process.exit(1);
}
const run = (cmd, opts = {}) => execSync(cmd, { stdio: "pipe", encoding: "utf8", ...opts }).trim();
const sh = (cmd) => {
  console.log(`$ ${cmd}`);
  if (!flag("dry-run")) execSync(cmd, { stdio: "inherit" });
};

if (run("git status --porcelain")) {
  console.error("✘ Cây làm việc chưa sạch. Hãy commit hoặc stash trước.");
  process.exit(1);
}
const branch = run("git rev-parse --abbrev-ref HEAD");
if (branch !== "main") console.warn(`⚠ Đang ở nhánh "${branch}", thông thường nên phát hành từ main.`);

const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const [maj, min, pat] = pkg.version.split(".").map(Number);
const next =
  bump === "major" ? `${maj + 1}.0.0` : bump === "minor" ? `${maj}.${min + 1}.0` : bump === "patch" ? `${maj}.${min}.${pat + 1}` : bump;
if (!/^\d+\.\d+\.\d+$/.test(next)) {
  console.error("✘ Phiên bản không hợp lệ:", next);
  process.exit(1);
}
const tag = `v${next}`;
if (run(`git tag -l ${tag}`)) {
  console.error(`✘ Tag ${tag} đã tồn tại`);
  process.exit(1);
}

if (!flag("skip-verify")) sh("pnpm verify");

// Changelog từ commit kể từ tag gần nhất
let prev = "";
try {
  prev = run("git describe --tags --abbrev=0");
} catch {}
const log = run(`git log ${prev ? `${prev}..HEAD` : "HEAD"} --no-merges --pretty="- %s (%h)"`) || "- Cải tiến nhỏ";
const date = new Date().toISOString().slice(0, 10);
const entry = `## ${tag} — ${date}\n\n${log}\n\n`;
const old = existsSync("CHANGELOG.md") ? readFileSync("CHANGELOG.md", "utf8").replace(/^# Changelog\s*/, "") : "";
console.log(`\n${entry}`);

if (!flag("dry-run")) {
  pkg.version = next;
  writeFileSync("package.json", JSON.stringify(pkg, null, 2) + "\n");
  writeFileSync("CHANGELOG.md", `# Changelog\n\n${entry}${old}`);
}
sh("git add package.json CHANGELOG.md");
sh(`git commit -m "chore(release): ${tag}"`);
sh(`git tag -a ${tag} -m "Piano Học ${tag}"`);
if (flag("push")) {
  sh("git push origin HEAD");
  sh(`git push origin ${tag}`);
  console.log("✔ Đã đẩy tag — theo dõi: gh run watch");
} else {
  console.log(`✔ Đã tạo ${tag} cục bộ. Đẩy lên bằng: git push origin HEAD ${tag}`);
}
