import { del, get, keys, set } from "idb-keyval";
import { assetUrl } from "../base-path";
import type { Catalog, CatalogEntry, Piece, PieceFile } from "../music/types";
import { parseMidi } from "./midi";
import { parseMusicXml, xmlFromMxl } from "./musicxml";
import { fromPieceFile } from "./piece-file";

const PREFIX = "piece:";

export function slugify(s: string) {
  return (
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48) || "piece"
  );
}

function uniqueId(base: string) {
  return `${slugify(base)}-${Math.random().toString(36).slice(2, 7)}`;
}

export type ImportFormat = "json" | "midi" | "musicxml";

/** PDF chỉ là hình ảnh bản nhạc: phải chuyển sang MusicXML trước khi nhập. */
export class PdfImportError extends Error {
  constructor(readonly fileName: string) {
    super("File PDF cần chuyển sang .mxl trước khi nhập");
    this.name = "PdfImportError";
  }
}

export function detectFormat(name: string, head?: Uint8Array): ImportFormat {
  const n = name.toLowerCase();
  const pdfHead = head && head[0] === 0x25 && head[1] === 0x50 && head[2] === 0x44 && head[3] === 0x46; // %PDF
  if (n.endsWith(".pdf") || pdfHead) throw new PdfImportError(name);
  if (/\.(mid|midi|kar)$/.test(n)) return "midi";
  if (/\.(mxl|musicxml|xml)$/.test(n)) return "musicxml";
  if (/\.json$/.test(n)) return "json";
  if (head && head[0] === 0x4d && head[1] === 0x54 && head[2] === 0x68 && head[3] === 0x64) return "midi";
  if (head && head[0] === 0x50 && head[1] === 0x4b) return "musicxml";
  if (head && head[0] === 0x7b) return "json";
  throw new Error("Định dạng không hỗ trợ. Dùng .mid, .musicxml, .mxl hoặc .json");
}

/** Phân tích dữ liệu thô thành Piece (chưa lưu). */
export function parseBytes(
  data: Uint8Array,
  name: string,
  format: ImportFormat = detectFormat(name, data),
  source: Piece["source"] = "import",
): Piece {
  const baseTitle = name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");
  let parsed: Omit<Piece, "id" | "source">;
  if (format === "midi") parsed = parseMidi(data, baseTitle);
  else if (format === "musicxml") {
    const isZip = data[0] === 0x50 && data[1] === 0x4b;
    const xml = isZip ? xmlFromMxl(data) : new TextDecoder().decode(data);
    parsed = parseMusicXml(xml, baseTitle);
  } else {
    parsed = fromPieceFile(JSON.parse(new TextDecoder().decode(data)) as PieceFile);
  }
  if (parsed.notes.length === 0) throw new Error("Bản nhạc không có nốt nào");
  return { ...parsed, id: uniqueId(parsed.title), source };
}

export async function saveImported(piece: Piece) {
  await set(PREFIX + piece.id, piece);
}

export async function importFile(file: File): Promise<Piece> {
  const data = new Uint8Array(await file.arrayBuffer());
  const piece = parseBytes(data, file.name);
  await saveImported(piece);
  return piece;
}

export async function importUrl(url: string, format?: ImportFormat, source: Piece["source"] = "import"): Promise<Piece> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Không tải được (${res.status})`);
  const data = new Uint8Array(await res.arrayBuffer());
  const name = decodeURIComponent(new URL(url, location.href).pathname.split("/").pop() || "piece");
  const piece = parseBytes(data, name, format ?? detectFormat(name, data), source);
  await saveImported(piece);
  return piece;
}

export async function listImported(): Promise<Piece[]> {
  const ks = (await keys()).filter((k) => typeof k === "string" && k.startsWith(PREFIX));
  const out: Piece[] = [];
  for (const k of ks) {
    const p = await get<Piece>(k);
    if (p) out.push(p);
  }
  return out.sort((a, b) => a.title.localeCompare(b.title));
}

export async function getImported(id: string): Promise<Piece | undefined> {
  return get<Piece>(PREFIX + id);
}

export async function removeImported(id: string) {
  await del(PREFIX + id);
}

// ───────────── Danh mục (catalog) công khai ─────────────

/** Danh mục mặc định: public/library/index.json của chính trang này. */
export const DEFAULT_CATALOG_URL = () => assetUrl("/library/index.json");

export async function fetchCatalog(url: string): Promise<Catalog & { base: string }> {
  const res = await fetch(url, { cache: "no-cache" });
  if (!res.ok) throw new Error(`Không tải được danh mục (${res.status})`);
  const json = (await res.json()) as Catalog;
  if (!json || !Array.isArray(json.pieces)) throw new Error("Danh mục không hợp lệ (thiếu pieces)");
  return { ...json, base: new URL(url, location.href).href };
}

export function entryUrl(entry: CatalogEntry, catalogBase: string) {
  return new URL(entry.url, catalogBase).href;
}

/** Tải một mục trong danh mục và lưu vào thư viện cá nhân. Giữ id ổn định để không nhân bản. */
export async function addFromCatalog(entry: CatalogEntry, catalogBase: string): Promise<Piece> {
  const id = `cat-${slugify(entry.id)}`;
  const existing = await getImported(id);
  if (existing) return existing;
  const res = await fetch(entryUrl(entry, catalogBase));
  if (!res.ok) throw new Error(`Không tải được bản nhạc (${res.status})`);
  const data = new Uint8Array(await res.arrayBuffer());
  const p = parseBytes(data, entry.title, entry.format, "catalog");
  const piece: Piece = {
    ...p,
    id,
    title: entry.title || p.title,
    composer: entry.composer ?? p.composer,
    level: entry.level ?? p.level,
    tags: entry.tags ?? p.tags,
  };
  await saveImported(piece);
  return piece;
}
