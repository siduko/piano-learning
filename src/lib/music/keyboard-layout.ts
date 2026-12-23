import { isBlack } from "./theory";

export interface KeyGeom {
  midi: number;
  black: boolean;
  /** % của chiều rộng bàn phím */
  left: number;
  width: number;
}

export interface KbLayout {
  lo: number;
  hi: number;
  whites: number;
  keys: KeyGeom[];
  byMidi: Map<number, KeyGeom>;
}

const downToWhite = (m: number) => {
  while (isBlack(m)) m--;
  return m;
};
const upToWhite = (m: number) => {
  while (isBlack(m)) m++;
  return m;
};

export function layoutKeyboard(lo: number, hi: number): KbLayout {
  lo = downToWhite(Math.max(21, lo));
  hi = upToWhite(Math.min(108, hi));
  let whites = 0;
  for (let m = lo; m <= hi; m++) if (!isBlack(m)) whites++;
  const w = 100 / whites;
  const bw = w * 0.6;
  const keys: KeyGeom[] = [];
  let wi = 0;
  for (let m = lo; m <= hi; m++) {
    if (isBlack(m)) keys.push({ midi: m, black: true, left: wi * w - bw / 2, width: bw });
    else {
      keys.push({ midi: m, black: false, left: wi * w, width: w });
      wi++;
    }
  }
  return { lo, hi, whites, keys, byMidi: new Map(keys.map((k) => [k.midi, k])) };
}

/** Chọn phạm vi hiển thị: ôm lấy bản nhạc, tối thiểu 3 quãng tám, bám ranh giới Đô. */
export function autoRange(pieceLo: number, pieceHi: number, mode: "auto" | 49 | 61 | 88 = "auto") {
  if (mode === 88) return { lo: 21, hi: 108 };
  if (mode === 61) return { lo: 36, hi: 96 };
  if (mode === 49) return { lo: 36, hi: 84 };
  let lo = Math.floor((pieceLo - 3) / 12) * 12;
  let hi = Math.ceil((pieceHi + 3) / 12) * 12;
  while (hi - lo < 36) {
    if (pieceLo - lo <= hi - pieceHi) lo -= 12;
    else hi += 12;
  }
  lo = Math.max(24, lo);
  hi = Math.min(108, hi);
  return { lo, hi };
}

/** Mức thu phóng: tự động, vừa bài, đủ 88 phím, hoặc số quãng tám đang hiện. */
export type KeyZoom = "auto" | "fit" | "full" | 1 | 2 | 3 | 4;

/** Phím trắng hẹp hơn mức này thì khó bấm bằng tay. */
export const MIN_KEY_PX = 28;
const COMFY_KEY_PX = 34;

/** Mọi phím trắng của đàn 88 phím (A0..C8). */
export const WHITES: number[] = Array.from({ length: 88 }, (_, i) => i + 21).filter((m) => !isBlack(m));

/** Số phím trắng được hiện; null = hiện trọn khoảng gốc, không cần lướt. */
export function windowSize(range: { lo: number; hi: number }, zoom: KeyZoom, widthPx: number): number | null {
  if (typeof zoom === "number") return zoom * 7 + 1;
  if (zoom !== "auto" || widthPx <= 0) return null;
  const base = layoutKeyboard(range.lo, range.hi).whites;
  return widthPx / base >= MIN_KEY_PX ? null : Math.max(8, Math.floor(widthPx / COMFY_KEY_PX));
}

const clampStart = (start: number, count: number) => Math.max(0, Math.min(WHITES.length - count, start));
/** vị trí phím trắng ngay tại hoặc ngay dưới nốt */
const whiteIndex = (midi: number) => {
  let i = 0;
  while (i + 1 < WHITES.length && WHITES[i + 1] <= midi) i++;
  return i;
};

/** Đặt khoảng hiện vào giữa các nốt cho trước. */
export function centerStart(count: number, notes: number[]) {
  const mid = (Math.min(...notes) + Math.max(...notes)) / 2;
  return clampStart(whiteIndex(mid) - Math.floor(count / 2), count);
}

/** Lướt ít nhất có thể để các nốt nằm trong khoảng hiện; quá rộng thì ưu tiên nốt thấp. */
export function followStart(start: number, count: number, notes: number[]) {
  if (!notes.length) return clampStart(start, count);
  const first = whiteIndex(Math.min(...notes));
  const top = Math.max(...notes);
  const last = whiteIndex(top) + (isBlack(top) ? 1 : 0);
  let next = start;
  if (last > next + count - 1) next = last - count + 2;
  if (first < next) next = first - 1;
  return clampStart(next, count);
}

export function windowRange(start: number, count: number) {
  const s = clampStart(start, count);
  return { lo: WHITES[s], hi: WHITES[s + count - 1] };
}
