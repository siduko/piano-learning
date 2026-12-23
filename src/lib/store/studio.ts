"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Draft, HandChoice } from "../studio/compose";

export interface StudioDraft extends Draft {
  /** id bản đã lưu trong thư viện, nếu có */
  id: string | null;
  title: string;
  bpm: number;
  timeSig: [number, number];
  fifths: number;
  hand: HandChoice;
  /** có thay đổi chưa lưu vào thư viện */
  dirty: boolean;
}

export const newDraft = (): StudioDraft => ({
  id: null,
  title: "Bản nhạc mới",
  bpm: 90,
  timeSig: [4, 4],
  fifths: 0,
  hand: "auto",
  notes: [],
  end: 0,
  dirty: false,
});

interface StudioState {
  draft: StudioDraft;
  edit: (patch: Partial<StudioDraft> | ((d: StudioDraft) => Partial<StudioDraft>)) => void;
  load: (d: StudioDraft) => void;
}

export const useStudio = create<StudioState>()(
  persist(
    (set) => ({
      draft: newDraft(),
      edit: (patch) => set((s) => ({ draft: { ...s.draft, dirty: true, ...(typeof patch === "function" ? patch(s.draft) : patch) } })),
      load: (draft) => set({ draft }),
    }),
    { name: "piano:studio", skipHydration: true },
  ),
);
