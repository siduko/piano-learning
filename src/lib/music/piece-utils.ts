import { measureLength } from "./theory";
import type { Hand, Note, Piece } from "./types";

export type HandSel = "both" | Hand;

export function pieceMeasureLen(p: Pick<Piece, "timeSig">) {
  return measureLength(p.timeSig);
}

export function pieceEndBeat(p: Piece) {
  let end = 0;
  for (const n of p.notes) end = Math.max(end, n.start + n.dur);
  return end;
}

export function measureCount(p: Piece) {
  return Math.max(1, Math.ceil(pieceEndBeat(p) / pieceMeasureLen(p) - 1e-6));
}

export function totalSeconds(p: Piece, tempoPct = 100) {
  return (pieceEndBeat(p) * 60) / ((p.bpm * tempoPct) / 100);
}

export function pieceRange(p: Piece) {
  let lo = 127;
  let hi = 0;
  for (const n of p.notes) {
    lo = Math.min(lo, n.midi);
    hi = Math.max(hi, n.midi);
  }
  if (lo > hi) return { lo: 48, hi: 72 };
  return { lo, hi };
}

export function filterHands(notes: Note[], hands: HandSel) {
  return hands === "both" ? notes : notes.filter((n) => n.hand === hands);
}

export interface Group {
  start: number;
  notes: Note[];
}

/** Gom các nốt cùng thời điểm (làm tròn 1/48 beat). */
export function groupByOnset(notes: Note[]): Group[] {
  const map = new Map<number, Note[]>();
  for (const n of notes) {
    const key = Math.round(n.start * 48);
    const arr = map.get(key);
    if (arr) arr.push(n);
    else map.set(key, [n]);
  }
  return [...map.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([k, ns]) => ({ start: k / 48, notes: ns }));
}

export function measureOf(p: Pick<Piece, "timeSig">, beat: number) {
  return Math.max(0, Math.floor(beat / pieceMeasureLen(p) + 1e-6));
}

/** Ngăn các nốt cách đều 16 để hiển thị & chấm điểm ổn định. */
export function quantize(x: number, grid = 0.25) {
  return Math.round(x / grid) * grid;
}

export function summarize(p: Piece) {
  const rh = p.notes.filter((n) => n.hand === "right").length;
  const lh = p.notes.length - rh;
  return { rh, lh, measures: measureCount(p), seconds: Math.round(totalSeconds(p)) };
}

/** Kỹ năng (skills) dùng cho gợi ý. */
export const SKILLS: Record<string, string> = {
  reading: "Đọc nốt",
  rhythm: "Nhịp điệu",
  "right-hand": "Tay phải",
  "left-hand": "Tay trái",
  "both-hands": "Hai tay phối hợp",
  scales: "Gam",
  chords: "Hợp âm",
  accidentals: "Thăng / giáng",
  minor: "Điệu thức thứ",
};
