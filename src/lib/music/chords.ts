import { noteNameVi } from "./theory";

const SHAPES: [string, number[]][] = [
  ["trưởng", [0, 4, 7]],
  ["thứ", [0, 3, 7]],
  ["giảm", [0, 3, 6]],
  ["tăng", [0, 4, 8]],
  ["sus2", [0, 2, 7]],
  ["sus4", [0, 5, 7]],
  ["7", [0, 4, 7, 10]],
  ["trưởng 7", [0, 4, 7, 11]],
  ["thứ 7", [0, 3, 7, 10]],
];

/** Tên hợp âm của các phím đang giữ (kèm /bè trầm nếu đảo), hoặc null. */
export function chordName(midis: Iterable<number>): string | null {
  const sorted = [...midis].sort((a, b) => a - b);
  const classes = [...new Set(sorted.map((m) => m % 12))];
  if (classes.length < 3) return null;
  const bass = sorted[0] % 12;
  // ưu tiên gốc là bè trầm
  for (const root of [bass, ...classes.filter((c) => c !== bass)]) {
    const rel = classes.map((c) => (c - root + 12) % 12).sort((a, b) => a - b);
    const shape = SHAPES.find(([, s]) => s.length === rel.length && s.every((v, i) => v === rel[i]));
    if (shape) return `${noteNameVi(60 + root)} ${shape[0]}${root === bass ? "" : ` / ${noteNameVi(60 + bass)}`}`;
  }
  return null;
}
