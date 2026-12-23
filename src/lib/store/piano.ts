"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Routing, Touch, Tuning } from "../audio/sound";

export type ReverbType = "off" | "room" | "stage" | "hall" | "church";

export interface PianoSound extends Routing, Tuning {
  reverb: ReverbType;
  reverbDepth: number;
  chorus: number;
  tremolo: number;
  /** -1 (tối) .. 1 (sáng) */
  brilliance: number;
  eqLow: number;
  eqMid: number;
  eqHigh: number;
  /** hệ số thời gian ngân sau khi nhả phím */
  release: number;
  touch: Touch;
  fixedVelocity: number;
  /** gửi tiếng, âm lượng, vang, chorus sang đàn qua MIDI OUT */
  sendToPiano: boolean;
  metroBpm: number;
  metroBeats: number;
}

export const PIANO_DEFAULTS: PianoSound = {
  voice: "grand",
  layer: false,
  layerVoice: "strings",
  layerBalance: 0.6,
  split: false,
  splitVoice: "organ-jazz",
  splitPoint: 54,
  transpose: 0,
  octave: 0,
  a4: 440,
  temperament: "equal",
  temperamentRoot: 0,
  reverb: "room",
  reverbDepth: 0.2,
  chorus: 0,
  tremolo: 0,
  brilliance: 0,
  eqLow: 0,
  eqMid: 0,
  eqHigh: 0,
  release: 1,
  touch: "medium",
  fixedVelocity: 90,
  sendToPiano: false,
  metroBpm: 90,
  metroBeats: 4,
};

export const usePiano = create<PianoSound & { set: (patch: Partial<PianoSound>) => void; reset: () => void }>()(
  persist(
    (set) => ({
      ...PIANO_DEFAULTS,
      set: (patch) => set(patch),
      reset: () => set({ ...PIANO_DEFAULTS }),
    }),
    { name: "piano:instrument", skipHydration: true },
  ),
);
