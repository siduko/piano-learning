import { LESSONS, lessonProgress, type Lesson } from "./curriculum";
import { PIECE_BY_ID } from "./music/pieces";
import { SKILLS } from "./music/piece-utils";
import type { Attempt, PieceStat } from "./store/progress";

export interface Recommendation {
  id: string;
  title: string;
  detail: string;
  href: string;
  tone: "primary" | "warn" | "good";
}

/** Ưu tiên bài đang học dở; không có thì bài chưa xong đầu tiên. */
export function nextLesson(pieces: Record<string, PieceStat>, done: string[], last?: string | null): Lesson | undefined {
  const open = LESSONS.filter((l) => !lessonProgress(l, pieces, done).complete);
  return open.find((l) => l.id === last) ?? open[0];
}

/** Điểm trung bình theo kỹ năng, dựa trên lịch sử chơi gần đây. */
export function skillScores(history: Attempt[]) {
  const acc = new Map<string, { sum: number; n: number; w: number }>();
  const recent = history.slice(-60);
  recent.forEach((a, i) => {
    const w = 0.5 + (i / Math.max(1, recent.length - 1)) * 0.5; // gần đây nặng hơn
    for (const t of a.tags) {
      const e = acc.get(t) ?? { sum: 0, n: 0, w: 0 };
      e.sum += a.score * w;
      e.w += w;
      e.n++;
      acc.set(t, e);
    }
  });
  return Object.keys(SKILLS).map((k) => {
    const e = acc.get(k);
    return { key: k, label: SKILLS[k], score: e ? Math.round(e.sum / e.w) : null, samples: e?.n ?? 0 };
  });
}

export function recommend(
  pieces: Record<string, PieceStat>,
  done: string[],
  history: Attempt[],
  midiConnected: boolean,
  lastLesson?: string | null,
): Recommendation[] {
  const out: Recommendation[] = [];
  const next = nextLesson(pieces, done, lastLesson);

  if (!midiConnected) {
    out.push({
      id: "midi",
      title: "Kết nối Yamaha P-45 để chấm điểm chính xác",
      detail: "Cắm cáp USB TO HOST, nhấn “Kết nối đàn” — độ trễ thấp hơn và không cần nhìn màn hình khi chơi.",
      href: "/settings",
      tone: "warn",
    });
  }
  if (next) {
    out.push({
      id: "next",
      title: `Bài tiếp theo: ${next.title}`,
      detail: next.goal,
      href: `/learn/${next.id}/`,
      tone: "primary",
    });
  }

  // kỹ năng yếu nhất
  const skills = skillScores(history).filter((s) => s.score !== null && s.samples >= 2);
  const weakest = skills.sort((a, b) => (a.score ?? 0) - (b.score ?? 0))[0];
  if (weakest && (weakest.score ?? 100) < 80) {
    const cand = Object.values(PIECE_BY_ID).find((p) => p.tags?.includes(weakest.key) && (pieces[p.id]?.best ?? 0) < 85);
    out.push({
      id: `skill-${weakest.key}`,
      title: `Cải thiện “${weakest.label}” (${weakest.score}%)`,
      detail: cand ? `Luyện thêm với “${cand.title}”.` : "Tập chậm hơn và chia nhỏ từng đoạn.",
      href: cand ? `/practice?piece=${cand.id}` : "/library",
      tone: "warn",
    });
  }

  // ôn lại bài chưa chắc
  const review = Object.entries(pieces)
    .filter(([id, s]) => !id.startsWith("drill:") && s.best >= 40 && s.best < 85)
    .sort((a, b) => a[1].best - b[1].best)[0];
  if (review) {
    const p = PIECE_BY_ID[review[0]];
    out.push({
      id: `review-${review[0]}`,
      title: `Ôn lại: ${p?.title ?? review[0]}`,
      detail: `Kỷ lục hiện tại ${review[1].best}%. Thử lại ở ${Math.max(50, review[1].bestTempo || 70)}% tốc độ để vượt 85%.`,
      href: `/practice?piece=${encodeURIComponent(review[0])}&mode=play`,
      tone: "primary",
    });
  }

  // tăng tốc bài đã giỏi
  const fast = Object.entries(pieces).find(([id, s]) => !id.startsWith("drill:") && s.best >= 90 && s.bestTempo > 0 && s.bestTempo < 100);
  if (fast) {
    out.push({
      id: `faster-${fast[0]}`,
      title: `Tăng tốc: ${PIECE_BY_ID[fast[0]]?.title ?? fast[0]}`,
      detail: `Bạn chơi tốt ở ${fast[1].bestTempo}% — thử 100%.`,
      href: `/practice?piece=${encodeURIComponent(fast[0])}&mode=play`,
      tone: "good",
    });
  }

  out.push({
    id: "sight",
    title: "10 phút đọc nhạc nhanh",
    detail: "Bài ngẫu nhiên mỗi lần — cách nhanh nhất để đọc được mọi bản nhạc.",
    href: "/reading",
    tone: "primary",
  });
  return out.slice(0, 5);
}
