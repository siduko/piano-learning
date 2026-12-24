// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { holdWakeLock } from "../src/lib/wake-lock";

function fakeNavigator() {
  const locks: { released: boolean; release: () => Promise<void> }[] = [];
  const request = vi.fn(async () => {
    const lock = { released: false, release: async () => void (lock.released = true) };
    locks.push(lock);
    return lock;
  });
  return { nav: { wakeLock: { request } } as unknown as Navigator, request, locks };
}

const tick = () => new Promise((r) => setTimeout(r));

describe("holdWakeLock", () => {
  it("xin khoá ngay và nhả khi dừng", async () => {
    const { nav, request, locks } = fakeNavigator();
    const stop = holdWakeLock(nav);
    await tick();
    expect(request).toHaveBeenCalledWith("screen");
    stop();
    expect(locks[0].released).toBe(true);
  });

  it("xin lại khi khoá bị hệ thống nhả, không xin trùng", async () => {
    const { nav, request, locks } = fakeNavigator();
    const stop = holdWakeLock(nav);
    await tick();
    document.dispatchEvent(new Event("visibilitychange"));
    await tick();
    expect(request).toHaveBeenCalledTimes(1);
    await locks[0].release();
    document.dispatchEvent(new Event("visibilitychange"));
    await tick();
    expect(request).toHaveBeenCalledTimes(2);
    stop();
    document.dispatchEvent(new Event("pointerdown"));
    await tick();
    expect(request).toHaveBeenCalledTimes(2);
  });

  it("không lỗi khi trình duyệt không hỗ trợ", () => {
    expect(() => holdWakeLock({} as Navigator)()).not.toThrow();
  });
});
