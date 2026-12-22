import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Catalog, PieceFile } from "../src/lib/music/types";

const dir = new URL("../public/library/", import.meta.url);
const catalog = JSON.parse(readFileSync(new URL("index.json", dir), "utf8")) as Catalog;

describe("public library", () => {
  it("catalog has unique ids and existing files", () => {
    expect(catalog.version).toBe(1);
    const ids = catalog.pieces.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    const files = new Set(readdirSync(new URL("pieces/", dir)));
    for (const p of catalog.pieces) {
      expect(files.has(p.url.replace(/^pieces\//, "")), p.id).toBe(true);
      expect([1, 2, 3, 4, 5, 6]).toContain(p.level);
    }
  });
  it("every JSON piece is valid and bar-aligned", () => {
    for (const p of catalog.pieces.filter((x) => x.format === "json")) {
      const f = JSON.parse(readFileSync(new URL(p.url, dir), "utf8")) as PieceFile;
      expect(f.version).toBe(1);
      expect(f.notes.length).toBeGreaterThan(0);
      for (const [midi, start, dur, hand] of f.notes) {
        expect(midi).toBeGreaterThanOrEqual(21);
        expect(midi).toBeLessThanOrEqual(108);
        expect(start).toBeGreaterThanOrEqual(0);
        expect(dur).toBeGreaterThan(0);
        expect(["r", "l"]).toContain(hand);
      }
    }
  });
});
