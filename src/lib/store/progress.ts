"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Attempt {
  pieceId: string;
  title: string;
  at: number;
  mode: "play" | "wait" | "drill";
  score: number;
  tempoPct: number;
  tags: string[];
  seconds: number;
  meanDeltaMs?: number;
  stdDeltaMs?: number;
  /** lượt tập một phần: chỉ vào lịch sử, không đổi thống kê của bài */
  partial?: boolean;
}

export interface PieceStat {
  best: number;
  plays: number;
  last: number;
  stars: 0 | 1 | 2 | 3;
  bestTempo: number;
}

/** Bài kiểm tra đang làm dở. */
export interface DrillRun {
  index: number;
  firstTry: number;
  seconds: number;
}

interface ProgressState {
  lessonsDone: string[];
  pieces: Record<string, PieceStat>;
  history: Attempt[];
  /** yyyy-mm-dd → giây luyện tập */
  daily: Record<string, number>;
  /** bài học mở gần nhất */
  lastLesson: string | null;
  /** bước đang học của từng bài */
  lessonStep: Record<string, number>;
  /** bài kiểm tra đang chọn của từng bài */
  lessonDrill: Record<string, string>;
  drillRun: Record<string, DrillRun>;
  visitLesson: (id: string) => void;
  setLessonStep: (id: string, step: number) => void;
  setLessonDrill: (id: string, drillId: string) => void;
  saveDrillRun: (drillId: string, run: DrillRun | null) => void;
  addAttempt: (a: Attempt) => void;
  completeLesson: (id: string) => void;
  addSeconds: (s: number) => void;
  reset: () => void;
}

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const useProgress = create<ProgressState>()(
  persist(
    (set) => ({
      lessonsDone: [],
      pieces: {},
      history: [],
      daily: {},
      lastLesson: null,
      lessonStep: {},
      lessonDrill: {},
      drillRun: {},
      visitLesson: (id) => set({ lastLesson: id }),
      setLessonStep: (id, step) => set((s) => ({ lessonStep: { ...s.lessonStep, [id]: step } })),
      setLessonDrill: (id, drillId) => set((s) => ({ lessonDrill: { ...s.lessonDrill, [id]: drillId } })),
      saveDrillRun: (drillId, run) =>
        set((s) => {
          const drillRun = { ...s.drillRun };
          if (run) drillRun[drillId] = run;
          else delete drillRun[drillId];
          return { drillRun };
        }),
      addAttempt: (a) =>
        set((s) => {
          const prev = s.pieces[a.pieceId];
          const stars = (a.score >= 90 ? 3 : a.score >= 75 ? 2 : a.score >= 50 ? 1 : 0) as 0 | 1 | 2 | 3;
          const updated = {
            ...s.pieces,
            [a.pieceId]: {
              best: Math.max(prev?.best ?? 0, a.score),
              plays: (prev?.plays ?? 0) + 1,
              last: a.at,
              stars: Math.max(prev?.stars ?? 0, stars) as 0 | 1 | 2 | 3,
              bestTempo: a.score >= 75 ? Math.max(prev?.bestTempo ?? 0, a.tempoPct) : (prev?.bestTempo ?? 0),
            },
          };
          const pieces = a.partial ? s.pieces : updated;
          const k = dayKey(new Date(a.at));
          return {
            pieces,
            history: [...s.history, a].slice(-200),
            daily: { ...s.daily, [k]: (s.daily[k] ?? 0) + a.seconds },
          };
        }),
      completeLesson: (id) => set((s) => (s.lessonsDone.includes(id) ? s : { lessonsDone: [...s.lessonsDone, id] })),
      addSeconds: (sec) => set((s) => ({ daily: { ...s.daily, [dayKey()]: (s.daily[dayKey()] ?? 0) + sec } })),
      reset: () => set({ lessonsDone: [], pieces: {}, history: [], daily: {}, lastLesson: null, lessonStep: {}, lessonDrill: {}, drillRun: {} }),
    }),
    { name: "piano:progress", skipHydration: true },
  ),
);

export function streakDays(daily: Record<string, number>) {
  let n = 0;
  const d = new Date();
  // hôm nay chưa tập thì vẫn tính chuỗi tới hôm qua
  if (!daily[dayKey(d)]) d.setDate(d.getDate() - 1);
  while (daily[dayKey(d)]) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
