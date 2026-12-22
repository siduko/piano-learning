import { dayKey, type PieceStat } from "./store/progress";

export interface ReviewItem {
  id: string;
  best: number;
  days: number;
}

/** Bài đã chơi, chưa đạt 100 và hôm nay chưa chơi: lâu chưa chơi và điểm thấp xếp trước. */
export function reviewQueue(pieces: Record<string, PieceStat>, now = Date.now(), limit = 3): ReviewItem[] {
  const today = dayKey(new Date(now));
  return Object.entries(pieces)
    .filter(([id, s]) => !id.startsWith("gen-") && s.best < 100 && dayKey(new Date(s.last)) !== today)
    .map(([id, s]) => ({ id, best: s.best, days: Math.max(1, Math.round((now - s.last) / 86_400_000)) }))
    .sort((a, b) => b.days * (100 - b.best) - a.days * (100 - a.best))
    .slice(0, limit);
}
