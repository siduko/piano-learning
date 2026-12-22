// Dựng public/library/index.json từ các file trong public/library/pieces.
//  - *.json  : định dạng piece v1 (đọc metadata trực tiếp)
//  - *.mid / *.mxl / *.musicxml : thêm vào danh mục; metadata lấy từ public/library/overrides.json (tuỳ chọn)
// Chạy: pnpm library:build
import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";

const dir = new URL("../public/library/pieces/", import.meta.url);
const outFile = new URL("../public/library/index.json", import.meta.url);
const overridesFile = new URL("../public/library/overrides.json", import.meta.url);
const overrides = existsSync(overridesFile) ? JSON.parse(readFileSync(overridesFile, "utf8")) : {};
const catalogName = overrides.$name ?? "Danh mục công khai";

const entries = [];
for (const f of readdirSync(dir).sort()) {
  const ext = f.split(".").pop().toLowerCase();
  const id = f.replace(/\.[^.]+$/, "");
  const ov = overrides[f] ?? {};
  if (ext === "json") {
    const j = JSON.parse(readFileSync(new URL(f, dir), "utf8"));
    if (j.version !== 1 || !Array.isArray(j.notes)) {
      console.warn("⚠ bỏ qua (không đúng định dạng piece v1):", f);
      continue;
    }
    const mlen = (j.timeSig[0] * 4) / j.timeSig[1];
    const end = Math.max(...j.notes.map((n) => n[1] + n[2]));
    const secs = Math.round((Math.ceil(end / mlen) * mlen * 60) / j.bpm);
    entries.push({
      id,
      title: j.title,
      composer: j.composer,
      level: j.level,
      url: `pieces/${f}`,
      format: "json",
      tags: j.tags,
      duration: secs,
      ...ov,
    });
  } else if (["mid", "midi"].includes(ext)) {
    entries.push({ id, title: id.replace(/[-_]+/g, " "), level: 3, url: `pieces/${f}`, format: "midi", ...ov });
  } else if (["mxl", "musicxml", "xml"].includes(ext)) {
    entries.push({ id, title: id.replace(/[-_]+/g, " "), level: 3, url: `pieces/${f}`, format: "musicxml", ...ov });
  }
}

const catalog = { version: 1, name: catalogName, updated: new Date().toISOString().slice(0, 10), pieces: entries };
writeFileSync(outFile, JSON.stringify(catalog, null, 2) + "\n");
console.log(`✔ index.json: ${entries.length} bản nhạc`);
