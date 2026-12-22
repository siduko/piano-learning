"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type NoteLabels = "none" | "letter" | "solfege";

export interface SettingsState {
  theme: "system" | "light" | "dark";
  volume: number;
  /** Phát tiếng synth khi bấm phím (tắt nếu đàn thật đã có loa) */
  soundOnInput: "auto" | "on" | "off";
  noteLabels: NoteLabels;
  keyboardRange: "auto" | 49 | 61 | 88;
  /** ms; dương = thiết bị bị trễ → trừ bớt khi chấm */
  latencyMs: number;
  metronomeVolume: number;
  midiOutId: string;
  /** Gửi bản demo ra loa của đàn qua MIDI OUT */
  demoToPiano: boolean;
  showFingers: boolean;
  catalogs: string[];
  set: (patch: Partial<Omit<SettingsState, "set" | "reset">>) => void;
  reset: () => void;
}

const defaults = {
  theme: "system" as const,
  volume: 0.8,
  soundOnInput: "auto" as const,
  noteLabels: "letter" as NoteLabels,
  keyboardRange: "auto" as const,
  latencyMs: 0,
  metronomeVolume: 0.6,
  midiOutId: "",
  demoToPiano: false,
  showFingers: true,
  catalogs: [] as string[],
};

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      ...defaults,
      set: (patch) => set(patch),
      reset: () => set({ ...defaults }),
    }),
    { name: "piano:settings", skipHydration: true },
  ),
);
