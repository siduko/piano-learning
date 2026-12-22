/** Phép tính thuần cho bản đồ nhiệt ô nhịp và "bóng ma". */

export type Heat = Record<number, number>;

export function mergeHeat(prev: Heat, scores: { measure: number; score: number }[]): Heat {
  const out = { ...prev };
  for (const { measure, score } of scores) {
    out[measure] = out[measure] === undefined ? score : Math.round((out[measure] + score) / 2);
  }
  return out;
}

/** Ô yếu nhất (dưới ngưỡng), hoặc null. */
export function weakestMeasure(heat: Heat, below = 85): number | null {
  let best: number | null = null;
  for (const [k, v] of Object.entries(heat)) {
    if (v < below && (best === null || v < heat[best])) best = Number(k);
  }
  return best;
}

export interface Ghost {
  score: number;
  tempoPct: number;
  /** beat của các nốt đánh đúng */
  hits: number[];
  /** [beat lúc bấm, midi] */
  presses: [number, number][];
}

export function betterGhost(prev: Ghost | undefined, next: Ghost) {
  if (!prev) return true;
  return next.score > prev.score || (next.score === prev.score && next.tempoPct >= prev.tempoPct);
}

export const hitsUntil = (hits: number[], beat: number) => hits.reduce((n, b) => n + (b <= beat ? 1 : 0), 0);
