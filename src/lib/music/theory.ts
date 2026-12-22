const SHARP = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const FLAT = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
const SOLFEGE_VI = ["Đô", "Rê", "Mi", "Fa", "Sol", "La", "Si"];
const LETTERS = ["C", "D", "E", "F", "G", "A", "B"];

export const MIDDLE_C = 60;

export function isBlack(midi: number) {
  return [1, 3, 6, 8, 10].includes(((midi % 12) + 12) % 12);
}

/** Tên nốt, ví dụ C#4. Chọn thăng/giáng theo hoá biểu. */
export function noteName(midi: number, fifths = 0, withOctave = true) {
  const table = fifths < 0 ? FLAT : SHARP;
  const name = table[((midi % 12) + 12) % 12];
  return withOctave ? `${name}${Math.floor(midi / 12) - 1}` : name;
}

/** Tên Việt: Đô, Rê, Mi ... (có dấu thăng/giáng). */
export function noteNameVi(midi: number, fifths = 0) {
  const n = noteName(midi, fifths, false);
  const idx = LETTERS.indexOf(n[0]);
  const acc = n.slice(1).replace("#", "♯").replace("b", "♭");
  return `${SOLFEGE_VI[idx]}${acc}`;
}

export function parseNote(name: string): number {
  const m = /^([A-Ga-g])([#b]?)(-?\d)$/.exec(name.trim());
  if (!m) throw new Error(`Tên nốt không hợp lệ: ${name}`);
  const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1].toUpperCase() as "C"];
  const acc = m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0;
  return (parseInt(m[3], 10) + 1) * 12 + base + acc;
}

/** Khoá VexFlow: "c#/4" */
export function vexKey(midi: number, fifths = 0) {
  const n = noteName(midi, fifths, false).toLowerCase();
  return `${n}/${Math.floor(midi / 12) - 1}`;
}

const MAJOR_KEYS = ["Cb", "Gb", "Db", "Ab", "Eb", "Bb", "F", "C", "G", "D", "A", "E", "B", "F#", "C#"];
const MINOR_KEYS = ["Ab", "Eb", "Bb", "F", "C", "G", "D", "A", "E", "B", "F#", "C#", "G#", "D#", "A#"];

export function keyName(fifths: number, minor = false) {
  const i = Math.max(-7, Math.min(7, fifths)) + 7;
  return minor ? `${MINOR_KEYS[i]}m` : MAJOR_KEYS[i];
}

export function keyNameVi(fifths: number, minor = false) {
  const i = Math.max(-7, Math.min(7, fifths)) + 7;
  const k = minor ? MINOR_KEYS[i] : MAJOR_KEYS[i];
  const idx = LETTERS.indexOf(k[0]);
  const acc = k.slice(1).replace("#", "♯").replace("b", "♭");
  return `${SOLFEGE_VI[idx]}${acc} ${minor ? "thứ" : "trưởng"}`;
}

/** Số fifths từ tên điệu (ví dụ "G", "Bb", "Am"). */
export function fifthsFromKey(tonic: string, minor: boolean): number {
  const list = minor ? MINOR_KEYS : MAJOR_KEYS;
  const i = list.indexOf(tonic);
  return i < 0 ? 0 : i - 7;
}

export function measureLength(timeSig: [number, number]) {
  return (timeSig[0] * 4) / timeSig[1];
}

/** Khoảng cách 1 lần gõ metronome (tính bằng nốt đen). */
export function clickUnit(timeSig: [number, number]) {
  const [n, d] = timeSig;
  if (d === 8 && n % 3 === 0 && n >= 6) return 1.5;
  return 4 / d;
}

export const INTERVALS: Record<number, string> = {
  0: "Đồng âm (1)",
  1: "Quãng 2 thứ",
  2: "Quãng 2 trưởng",
  3: "Quãng 3 thứ",
  4: "Quãng 3 trưởng",
  5: "Quãng 4 đúng",
  6: "Quãng 4 tăng",
  7: "Quãng 5 đúng",
  8: "Quãng 6 thứ",
  9: "Quãng 6 trưởng",
  10: "Quãng 7 thứ",
  11: "Quãng 7 trưởng",
  12: "Quãng 8 đúng",
};
