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
