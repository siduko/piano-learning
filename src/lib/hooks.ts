"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { create } from "zustand";
import { themeRelease } from "./events";
import { pianoInput } from "./input/piano-input";
import { useInsights } from "./store/insights";
import { useProgress } from "./store/progress";
import { useSettings } from "./store/settings";
import { useStudio } from "./store/studio";

const useReady = create<{ ready: boolean }>(() => ({ ready: false }));

/** Gọi một lần ở AppShell: nạp settings + progress từ localStorage. */
export function hydrateStores() {
  return Promise.all([useSettings.persist.rehydrate(), useProgress.persist.rehydrate(), useInsights.persist.rehydrate(), useStudio.persist.rehydrate()]).then(() => {
    const patch = themeRelease(useSettings.getState().themeSeen);
    if (patch) useSettings.getState().set(patch);
    useReady.setState({ ready: true });
  });
}

/** true sau khi store (localStorage) đã nạp xong — tránh lệch SSR/CSR. */
export const useHydrated = () => useReady((s) => s.ready);

const NARROW = "(max-width: 640px)";
const subscribeNarrow = (cb: () => void) => {
  const mq = window.matchMedia(NARROW);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/** true trên màn hình điện thoại: bàn phím cần ít quãng tám hơn. */
export const useNarrowScreen = () =>
  useSyncExternalStore(subscribeNarrow, () => window.matchMedia(NARROW).matches, () => false);

/** Tập các phím đang được nhấn (từ mọi nguồn). */
export function usePressedKeys() {
  const [pressed, setPressed] = useState<Set<number>>(new Set());
  useEffect(() => {
    const sync = () => setPressed(new Set(pianoInput.down.keys()));
    return pianoInput.subscribe(sync);
  }, []);
  return pressed;
}
