"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { KeyZoom } from "../music/keyboard-layout";
import { LATEST_EVENT, type EventId } from "../events";

export type NoteLabels = "none" | "letter" | "solfege";

export interface SettingsState {
  theme: "system" | "light" | "dark";
  /** trang trí theo sự kiện */
  eventTheme: EventId;
  /** theme mới nhất người dùng đã được chuyển sang (xem themeRelease) */
  themeSeen: string;
  sidebarCollapsed: boolean;
  volume: number;
  /** Phát tiếng synth khi bấm phím (tắt nếu đàn thật đã có loa) */
  soundOnInput: "auto" | "on" | "off";
  noteLabels: NoteLabels;
  keyboardRange: "auto" | 49 | 61 | 88;
  /** mức thu phóng bàn phím trên màn hình */
  keyZoom: KeyZoom;
  /** ms; dương = thiết bị bị trễ → trừ bớt khi chấm */
  latencyMs: number;
  metronomeVolume: number;
  midiOutId: string;
  /** Gửi bản demo ra loa của đàn qua MIDI OUT */
  demoToPiano: boolean;
  showFingers: boolean;
  catalogs: string[];
  /** hiệu ứng hình ảnh khi tập; null = theo cài đặt "giảm chuyển động" của hệ thống */
  effects: boolean | null;
  /** hiện "bóng ma" của lượt tốt nhất */
  ghost: boolean;
  dailyGoalMin: number;
  /** không cho màn hình tự tắt khi đang mở ứng dụng */
  keepAwake: boolean;
  /** dải 88 phím thu nhỏ phía trên đàn */
  keyMap: boolean;
  set: (patch: Partial<Omit<SettingsState, "set" | "reset">>) => void;
  reset: () => void;
}

const defaults = {
  theme: "system" as const,
  eventTheme: LATEST_EVENT as EventId,
  themeSeen: "",
  sidebarCollapsed: false,
  volume: 0.8,
  soundOnInput: "auto" as const,
  noteLabels: "letter" as NoteLabels,
  keyboardRange: "auto" as const,
  keyZoom: "auto" as KeyZoom,
  latencyMs: 0,
  metronomeVolume: 0.6,
  midiOutId: "",
  demoToPiano: false,
  showFingers: true,
  catalogs: [] as string[],
  effects: null as boolean | null,
  ghost: false,
  dailyGoalMin: 15,
  keepAwake: true,
  keyMap: true,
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
