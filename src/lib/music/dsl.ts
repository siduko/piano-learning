// DSL ghi nhạc gọn để viết bài tập. KHÔNG import giá trị từ file khác
// (để script scripts/seed-library.mjs chạy được bằng node --experimental-strip-types).
import type { Hand, Level, Note, Piece } from "./types";

const BASE: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const DUR: Record<string, number> = { w: 4, h: 2, q: 1, e: 0.5, s: 0.25 };

export function pitch(name: string): number {
  const m = /^([A-Ga-g])([#b]?)(-?\d)$/.exec(name.trim());
  if (!m) throw new Error(`Nốt không hợp lệ: "${name}"`);
  const acc = m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0;
  return (parseInt(m[3], 10) + 1) * 12 + BASE[m[1].toUpperCase()] + acc;
}

function duration(token: string): number {
  // "1", "0.5", "q", "q.", "e"
  const dotted = token.endsWith(".") && /[whqes]\.$/.test(token);
  const t = dotted ? token.slice(0, -1) : token;
  const v = t in DUR ? DUR[t] : parseFloat(t);
  if (!Number.isFinite(v) || v <= 0) throw new Error(`Trường độ không hợp lệ: "${token}"`);
  return dotted ? v * 1.5 : v;
}

/**
 * Cú pháp:  "C4:q D4:q E4+G4:h r:q | C4:1"
 *  - nhiều nốt cách nhau bằng "+" là hợp âm
 *  - r là dấu lặng
 *  - trường độ: w h q e s (có thể thêm . ) hoặc số beat (1 = nốt đen)
 *  - ngón tay (tuỳ chọn): "C4:q/1" = ngón 1
 *  - "|" chỉ để dễ đọc
 */
export function seq(text: string, hand: Hand, offset = 0): { notes: Note[]; end: number } {
  const notes: Note[] = [];
  let t = offset;
  for (const raw of text.split(/\s+/)) {
    if (!raw || raw === "|") continue;
    const [p, rest] = raw.split(":");
    if (rest === undefined) throw new Error(`Thiếu trường độ: "${raw}"`);
    const [d, f] = rest.split("/");
    const len = duration(d);
    if (p !== "r") {
      for (const n of p.split("+")) {
        const note: Note = { midi: pitch(n), start: t, dur: len, hand };
        if (f) note.finger = parseInt(f, 10);
        notes.push(note);
      }
    }
    t += len;
  }
  return { notes, end: t };
}

export interface PieceSpec {
  id: string;
  title: string;
  composer?: string;
  description?: string;
  level: Level;
  bpm: number;
  timeSig?: [number, number];
  fifths?: number;
  minor?: boolean;
  rh?: string;
  lh?: string;
  /** Độ dài (beat) của ô nhịp lấy đà đầu bài. */
  pickup?: number;
  tags?: string[];
  source?: Piece["source"];
}

export function buildPiece(s: PieceSpec): Piece {
  const timeSig = s.timeSig ?? [4, 4];
  const measure = (timeSig[0] * 4) / timeSig[1];
  const offset = s.pickup ? measure - s.pickup : 0;
  const notes: Note[] = [];
  if (s.rh) notes.push(...seq(s.rh, "right", offset).notes);
  if (s.lh) notes.push(...seq(s.lh, "left", offset).notes);
  notes.sort((a, b) => a.start - b.start || a.midi - b.midi);
  return {
    id: s.id,
    title: s.title,
    composer: s.composer,
    description: s.description,
    level: s.level,
    bpm: s.bpm,
    timeSig,
    fifths: s.fifths ?? 0,
    minor: s.minor,
    notes,
    tags: s.tags,
    source: s.source ?? "builtin",
  };
}
