/** Vị trí một nốt trên khuông để vẽ nhanh ở trang chủ. */
export interface StaffPosition {
  clef: "treble" | "bass";
  /** số bậc tính từ dòng dưới cùng (0 = dòng 1, 8 = dòng 5) */
  step: number;
  sharp: boolean;
  /** số quãng tám đã dời để nốt nằm gần khuông (dương = ghi thấp hơn thật) */
  octaves: number;
}

const DEGREE = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
const SHARPS = [1, 3, 6, 8, 10];

export function staffPosition(midi: number): StaffPosition {
  let shown = midi;
  while (shown > 84) shown -= 12;
  while (shown < 36) shown += 12;
  const clef = shown >= 60 ? "treble" : "bass";
  const diatonic = DEGREE[shown % 12] + 7 * (Math.floor(shown / 12) - 1);
  // dòng dưới: Mi4 (khoá Sol), Sol2 (khoá Fa)
  return { clef, step: diatonic - (clef === "treble" ? 30 : 18), sharp: SHARPS.includes(shown % 12), octaves: (midi - shown) / 12 };
}
