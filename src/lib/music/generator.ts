import { buildPiece } from "./dsl";
import { noteName, parseNote } from "./theory";
import type { Level, Piece } from "./types";

/** PRNG có seed (mulberry32) để bài đọc nhạc tái lập được từ URL. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface SightParams {
  /** 1–5: độ khó */
  level: 1 | 2 | 3 | 4 | 5;
  seed: number;
  hands: "right" | "left" | "both";
  fifths: number;
  bars: number;
}

const C_MAJOR = [0, 2, 4, 5, 7, 9, 11];
const SCALE_BY_FIFTHS = (f: number) => {
  const tonic = (((f * 7) % 12) + 12) % 12;
  return C_MAJOR.map((d) => (d + tonic) % 12);
};

function bar(r: () => number, beats: number, level: number): string[] {
  // trả về chuỗi trường độ của một ô nhịp
  const pool =
    level <= 1 ? [1, 1, 1, 2] : level === 2 ? [1, 1, 2, 0.5, 0.5] : level === 3 ? [1, 0.5, 0.5, 1.5, 2, 1] : [1, 0.5, 0.5, 0.25, 0.25, 1.5, 2];
  const out: string[] = [];
  let left = beats;
  while (left > 1e-6) {
    const fits = pool.filter((d) => d <= left + 1e-6);
    let d = fits[Math.floor(r() * fits.length)];
    if (d === 0.25) {
      // luôn đi theo cặp / nhóm 4 móc kép
      const n = Math.min(Math.round(left / 0.25), 4);
      for (let i = 0; i < n; i++) out.push("0.25");
      left -= n * 0.25;
      continue;
    }
    if (d === 0.5 && left >= 1) {
      out.push("0.5", "0.5");
      left -= 1;
      continue;
    }
    d = Math.min(d, left);
    out.push(String(d));
    left -= d;
  }
  return out;
}

export function generateSightReading(params: SightParams): Piece {
  const { level, seed, hands, fifths, bars } = params;
  const r = rng(seed);
  const scale = SCALE_BY_FIFTHS(fifths);
  const tonic = scale[0];
  const toMidi = (octaveBase: number, degree: number) => {
    const oct = Math.floor(degree / 7);
    const pc = scale[((degree % 7) + 7) % 7];
    // octaveBase = midi of tonic
    const base = octaveBase + ((pc - tonic + 12) % 12);
    return base + oct * 12;
  };
  const rhTonic = 60 + ((tonic - 0 + 12) % 12) - (tonic > 6 ? 12 : 0);
  const lhTonic = rhTonic - 24;
  const span = level <= 1 ? 4 : level === 2 ? 6 : level === 3 ? 8 : 11;
  const maxStep = level <= 1 ? 1 : level === 2 ? 2 : level === 3 ? 3 : 4;

  const buildLine = (base: number, startDegree: number, bass: boolean) => {
    let deg = startDegree;
    const parts: string[] = [];
    for (let b = 0; b < bars; b++) {
      const durs = bar(r, 4, bass ? Math.min(level, 2) : level);
      for (const d of durs) {
        const rest = level >= 3 && r() < 0.08 && b > 0;
        if (rest) parts.push(`r:${d}`);
        else parts.push(`${noteName(toMidi(base, deg), 0).replace(/#?(\d)$/, (m) => m)}:${d}`);
        const step = Math.floor(r() * (maxStep * 2 + 1)) - maxStep;
        deg = Math.max(startDegree - 2, Math.min(startDegree + span - 3, deg + step));
      }
      parts.push("|");
    }
    // cuối bài kết ở chủ âm
    const last = parts.lastIndexOf("|");
    parts.splice(last, 1);
    return parts.join(" ");
  };

  // noteName dùng tên thăng; với hoá biểu giáng ta vẫn nhận ra qua parseNote (Cb… không dùng ở đây)
  const rh = hands !== "left" ? buildLine(rhTonic, 0, false) : undefined;
  const lh = hands !== "right" ? buildLine(lhTonic, 0, true) : undefined;
  void parseNote;

  const lvl = Math.min(6, level + 1) as Level;
  return buildPiece({
    id: `gen-${level}-${hands}-${fifths}-${bars}-${seed}`,
    title: `Đọc nhạc nhanh – cấp ${level}`,
    description: "Bài đọc nhạc ngẫu nhiên: nhìn khuông nhạc và chơi ngay, không luyện trước.",
    level: lvl,
    bpm: 60 + level * 8,
    fifths,
    rh,
    lh,
    tags: ["reading", hands === "both" ? "both-hands" : hands === "right" ? "right-hand" : "left-hand"],
    source: "generated",
  });
}

export function parseGenId(id: string): SightParams | null {
  const m = /^gen-(\d)-(right|left|both)-(-?\d+)-(\d+)-(\d+)$/.exec(id);
  if (!m) return null;
  return {
    level: Number(m[1]) as SightParams["level"],
    hands: m[2] as SightParams["hands"],
    fifths: Number(m[3]),
    bars: Number(m[4]),
    seed: Number(m[5]),
  };
}
