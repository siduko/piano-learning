"use client";

import { create } from "zustand";

export type WindowId = "progress" | "settings" | "midi" | "piano";

/** Cửa sổ ứng dụng đang mở (mỗi lúc một cửa sổ). */
export const useWindows = create<{ open: WindowId | null; show: (id: WindowId | null) => void }>((set) => ({
  open: null,
  show: (open) => set({ open }),
}));
