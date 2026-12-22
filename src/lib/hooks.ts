"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import { pianoInput } from "./input/piano-input";
import { useProgress } from "./store/progress";
import { useSettings } from "./store/settings";

const useReady = create<{ ready: boolean }>(() => ({ ready: false }));

/** Gọi một lần ở AppShell: nạp settings + progress từ localStorage. */
export function hydrateStores() {
  return Promise.all([useSettings.persist.rehydrate(), useProgress.persist.rehydrate()]).then(() =>
    useReady.setState({ ready: true }),
  );
}

/** true sau khi store (localStorage) đã nạp xong — tránh lệch SSR/CSR. */
export const useHydrated = () => useReady((s) => s.ready);

/** Tập các phím đang được nhấn (từ mọi nguồn). */
export function usePressedKeys() {
  const [pressed, setPressed] = useState<Set<number>>(new Set());
  useEffect(() => {
    const sync = () => setPressed(new Set(pianoInput.down.keys()));
    return pianoInput.subscribe(sync);
  }, []);
  return pressed;
}
