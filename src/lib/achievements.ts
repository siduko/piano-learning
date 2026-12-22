import { LESSONS, lessonProgress, type Lesson } from "./curriculum";

export type NodeState = "done" | "open" | "locked";

/** Trạng thái trên bản đồ. "locked" chỉ để hiển thị, bài vẫn bấm vào được. */
export function lessonStates(
  pieces: Record<string, { best: number }>,
  done: string[],
  lessons: Lesson[] = LESSONS,
): NodeState[] {
  const complete = lessons.map((l) => lessonProgress(l, pieces, done).complete);
  return complete.map((c, i) => (c ? "done" : i === 0 || complete[i - 1] ? "open" : "locked"));
}

export interface BadgeInput {
  pieces: Record<string, { best: number; stars: number }>;
  lessonsCompleted: number;
  streak: number;
  totalSeconds: number;
  highScores: { shoot?: number; ear?: number };
}

export interface Achievement {
  id: string;
  icon: string;
  title: string;
  detail: string;
  value: number;
  goal: number;
  earned: boolean;
}

export function achievements(x: BadgeInput): Achievement[] {
  const songs = Object.entries(x.pieces).filter(([id]) => !id.startsWith("drill:"));
  const list: [string, string, string, string, number, number][] = [
    ["first", "🎹", "Nốt đầu tiên", "Hoàn tất một lượt tập", songs.length, 1],
    ["songs5", "🎼", "Năm bản nhạc", "Đạt 70% ở 5 bản nhạc", songs.filter(([, s]) => s.best >= 70).length, 5],
    ["star", "⭐", "Ba sao", "Đạt 3 sao một bản nhạc", songs.filter(([, s]) => s.stars === 3).length, 1],
    ["perfect", "💯", "Không tì vết", "Đạt 100% một bản nhạc", songs.filter(([, s]) => s.best === 100).length, 1],
    ["streak3", "🔥", "Ba ngày liền", "Chuỗi 3 ngày", x.streak, 3],
    ["streak7", "🚀", "Cả tuần", "Chuỗi 7 ngày", x.streak, 7],
    ["hour", "⏱️", "Một giờ bên đàn", "Luyện tổng cộng 60 phút", Math.floor(x.totalSeconds / 60), 60],
    ["lessons10", "🎓", "Mười bài học", "Hoàn thành 10 bài", x.lessonsCompleted, 10],
    ["shoot", "🎯", "Xạ thủ", "Bắn 25 nốt trong một ván", x.highScores.shoot ?? 0, 25],
    ["ear", "👂", "Tai thính", "Đánh lại chuỗi 6 nốt", x.highScores.ear ?? 0, 6],
  ];
  return list.map(([id, icon, title, detail, value, goal]) => ({
    id,
    icon,
    title,
    detail,
    value: Math.min(value, goal),
    goal,
    earned: value >= goal,
  }));
}
