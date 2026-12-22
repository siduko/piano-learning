"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { betterGhost, mergeHeat, type Ghost, type Heat } from "../insights";

export type Game = "shoot" | "ear";

interface InsightsState {
  heat: Record<string, Heat>;
  ghosts: Record<string, Ghost>;
  highScores: Partial<Record<Game, number>>;
  addHeat: (pieceId: string, scores: { measure: number; score: number }[]) => void;
  offerGhost: (pieceId: string, ghost: Ghost) => void;
  addHighScore: (game: Game, score: number) => void;
  reset: () => void;
}

const empty = { heat: {}, ghosts: {}, highScores: {} };

export const useInsights = create<InsightsState>()(
  persist(
    (set) => ({
      ...empty,
      addHeat: (id, scores) => set((s) => ({ heat: { ...s.heat, [id]: mergeHeat(s.heat[id] ?? {}, scores) } })),
      offerGhost: (id, ghost) => set((s) => (betterGhost(s.ghosts[id], ghost) ? { ghosts: { ...s.ghosts, [id]: ghost } } : s)),
      addHighScore: (game, score) => set((s) => ({ highScores: { ...s.highScores, [game]: Math.max(score, s.highScores[game] ?? 0) } })),
      reset: () => set(empty),
    }),
    { name: "piano:insights", skipHydration: true },
  ),
);
