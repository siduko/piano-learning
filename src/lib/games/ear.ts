/** Game luyện tai: nghe chuỗi nốt rồi đánh lại. */

export type EarLevel = "easy" | "medium" | "hard";

export const EAR_POOLS: Record<EarLevel, number[]> = {
  easy: [60, 62, 64, 65, 67],
  medium: [60, 62, 64, 65, 67, 69, 71, 72],
  hard: [60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72],
};

export const START_LENGTH = 2;

/** Thêm một nốt, không lặp nốt liền trước. */
export function extend(seq: number[], pool: number[], rng = Math.random): number[] {
  const choices = pool.filter((m) => m !== seq[seq.length - 1]);
  return [...seq, choices[Math.floor(rng() * choices.length)]];
}

export function newSequence(pool: number[], rng = Math.random) {
  let seq: number[] = [];
  while (seq.length < START_LENGTH) seq = extend(seq, pool, rng);
  return seq;
}

export function checkNote(seq: number[], index: number, midi: number): "next" | "complete" | "wrong" {
  if (seq[index] !== midi) return "wrong";
  return index === seq.length - 1 ? "complete" : "next";
}
