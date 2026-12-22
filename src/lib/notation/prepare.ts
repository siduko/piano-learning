import { measureCount, pieceMeasureLen, quantize } from "../music/piece-utils";
import type { Hand, Piece } from "../music/types";

export interface Chunk {
  /** beat tuyệt đối của chunk */
  beat: number;
  /** độ dài hiển thị (beat) */
  len: number;
  /** mã trường độ VexFlow: w h q 8 16 */
  vex: string;
  dots: number;
  rest: boolean;
  midis: number[];
  /** nối bằng dấu luyến (tie) từ chunk trước */
  tied: boolean;
}

const PIECES: { beats: number; vex: string; dots: number }[] = [
  { beats: 4, vex: "w", dots: 0 },
  { beats: 3, vex: "h", dots: 1 },
  { beats: 2, vex: "h", dots: 0 },
  { beats: 1.5, vex: "q", dots: 1 },
  { beats: 1, vex: "q", dots: 0 },
  { beats: 0.75, vex: "8", dots: 1 },
  { beats: 0.5, vex: "8", dots: 0 },
  { beats: 0.25, vex: "16", dots: 0 },
];

/** Tách một độ dài thành các nốt chuẩn (có thể nối nhau bằng dấu luyến). */
export function decompose(len: number) {
  const out: { beats: number; vex: string; dots: number }[] = [];
  let left = quantize(len);
  while (left >= 0.25 - 1e-6) {
    const p = PIECES.find((x) => x.beats <= left + 1e-6)!;
    out.push(p);
    left -= p.beats;
  }
  return out;
}

export function prepareMeasure(piece: Piece, mi: number, hand: Hand): Chunk[] {
  const mlen = pieceMeasureLen(piece);
  const ms = mi * mlen;
  const me = ms + mlen;
  const eps = 1e-6;
  const notes = piece.notes.filter((n) => n.hand === hand && n.start >= ms - eps && n.start < me - eps);

  const groups = new Map<number, { midis: number[]; dur: number }>();
  for (const n of notes) {
    const k = quantize(n.start);
    const g = groups.get(k) ?? { midis: [], dur: 0 };
    if (!g.midis.includes(n.midi)) g.midis.push(n.midi);
    g.dur = Math.max(g.dur, n.dur);
    groups.set(k, g);
  }
  const onsets = [...groups.keys()].sort((a, b) => a - b);
  const chunks: Chunk[] = [];
  let cursor = ms;

  const pushRest = (from: number, to: number) => {
    let t = from;
    for (const d of decompose(to - from)) {
      chunks.push({ beat: t, len: d.beats, vex: d.vex, dots: d.dots, rest: true, midis: [], tied: false });
      t += d.beats;
    }
  };

  if (onsets.length === 0) {
    pushRest(ms, me);
    return chunks;
  }

  onsets.forEach((o, i) => {
    if (o > cursor + eps) pushRest(cursor, o);
    const g = groups.get(o)!;
    const next = i + 1 < onsets.length ? onsets[i + 1] : me;
    const shown = Math.max(0.25, quantize(Math.min(g.dur, next - o, me - o)));
    const midis = [...g.midis].sort((a, b) => a - b);
    let t = o;
    decompose(shown).forEach((d, k) => {
      chunks.push({ beat: t, len: d.beats, vex: d.vex, dots: d.dots, rest: false, midis, tied: k > 0 });
      t += d.beats;
    });
    cursor = o + shown;
  });
  if (me - cursor > eps) pushRest(cursor, me);
  return chunks;
}

export function totalMeasures(piece: Piece) {
  return measureCount(piece);
}
