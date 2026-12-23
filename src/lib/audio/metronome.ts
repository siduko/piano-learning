"use client";

import { create } from "zustand";
import { usePiano } from "../store/piano";
import { useSettings } from "../store/settings";
import { click, unlockAudio } from "./synth";

let timer: ReturnType<typeof setInterval> | undefined;

/** Metronome đứng riêng của bảng đàn; chạy tiếp khi đóng cửa sổ. */
export const useMetronome = create<{ running: boolean; toggle: () => void }>((set, get) => ({
  running: false,
  toggle() {
    clearInterval(timer);
    if (get().running) return set({ running: false });
    void unlockAudio();
    let next = performance.now() + 60;
    let beat = 0;
    const tick = () => {
      const { metroBpm, metroBeats } = usePiano.getState();
      // máy ngủ dậy thì bỏ qua các phách đã lỡ
      next = Math.max(next, performance.now());
      while (next < performance.now() + 250) {
        click(next, beat % metroBeats === 0, useSettings.getState().metronomeVolume);
        next += 60000 / metroBpm;
        beat++;
      }
    };
    tick();
    timer = setInterval(tick, 80);
    set({ running: true });
  },
}));
