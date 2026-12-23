"use client";

import { create } from "zustand";

export type FocusMode = "off" | "sheet" | "keys";

/** Chế độ tập trung. Không lưu lại: mở lại ứng dụng thì về giao diện đầy đủ. */
export const useFocus = create<{ mode: FocusMode; set: (mode: FocusMode) => void }>((set, get) => ({
  mode: "off",
  set(mode) {
    const was = get().mode;
    if (mode === was) return;
    set({ mode });
    const root = document.documentElement;
    if (mode === "off") delete root.dataset.focus;
    else root.dataset.focus = mode;
    // toàn màn hình nếu trình duyệt cho phép (iOS Safari thì không)
    if (was === "off") root.requestFullscreen?.().catch(() => {});
    else if (mode === "off" && document.fullscreenElement) document.exitFullscreen().catch(() => {});
  },
}));
