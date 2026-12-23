"use client";

import { create } from "zustand";
import { assetUrl } from "../base-path";
import { updateState, type UpdateState, type VersionInfo } from "../version";

export const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION ?? "0.0.0";
export const APP_BUILD = process.env.NEXT_PUBLIC_APP_BUILD ?? "dev";
/** bản dev không có version.json để so sánh */
export const CAN_UPDATE = process.env.NODE_ENV === "production";

interface UpdatesState {
  status: UpdateState | "unknown" | "checking";
  remote: VersionInfo | null;
  /** build người dùng đã chọn "để sau" */
  dismissed: string | null;
  check: () => Promise<boolean>;
  dismiss: () => void;
}

async function fetchRemote(): Promise<VersionInfo> {
  const res = await fetch(`${assetUrl("/version.json")}?t=${Date.now()}`, { cache: "no-store" });
  if (!res.ok) throw new Error(String(res.status));
  const v = (await res.json()) as VersionInfo;
  if (!v.version || !v.build || !v.minVersion) throw new Error("version.json không hợp lệ");
  return v;
}

export const useUpdates = create<UpdatesState>((set, get) => ({
  status: "unknown",
  remote: null,
  dismissed: null,
  check: async () => {
    if (!CAN_UPDATE) return false;
    const before = get().status;
    if (before !== "forced") set({ status: "checking" });
    try {
      const remote = await fetchRemote();
      set({ remote, status: updateState({ version: APP_VERSION, build: APP_BUILD }, remote) });
      return true;
    } catch {
      set({ status: before });
      return false;
    }
  },
  dismiss: () => set({ dismissed: get().remote?.build ?? null }),
}));

/** Xoá cache và service worker rồi tải lại. Không đụng localStorage / IndexedDB. */
export async function forceUpdate() {
  // không có mạng mà xoá cache thì mất luôn bản offline
  await fetchRemote();
  if ("serviceWorker" in navigator) {
    const regs = await navigator.serviceWorker.getRegistrations();
    await Promise.all(regs.map((r) => r.unregister()));
  }
  if ("caches" in window) await Promise.all((await caches.keys()).map((k) => caches.delete(k)));
  await fetch(location.href, { cache: "reload" }).catch(() => {});
  location.reload();
}
