/**
 * Giữ màn hình sáng bằng Screen Wake Lock. Trình duyệt tự nhả khoá khi trang bị ẩn
 * (và có thể từ chối, vd. khi pin yếu), nên xin lại lúc trang hiện lại hoặc được chạm.
 * Trả về hàm nhả khoá.
 */
export function holdWakeLock(nav: Navigator = navigator, doc: Document = document) {
  if (!("wakeLock" in nav)) return () => {};
  let lock: WakeLockSentinel | null = null;
  let pending = false;
  let stopped = false;

  const acquire = async () => {
    if (stopped || pending || doc.visibilityState !== "visible" || (lock && !lock.released)) return;
    pending = true;
    try {
      lock = await nav.wakeLock.request("screen");
      if (stopped) await lock.release();
    } catch {
      /* bị từ chối: thử lại ở lần hiện/chạm sau */
    } finally {
      pending = false;
    }
  };

  doc.addEventListener("visibilitychange", acquire);
  doc.addEventListener("pointerdown", acquire);
  void acquire();

  return () => {
    stopped = true;
    doc.removeEventListener("visibilitychange", acquire);
    doc.removeEventListener("pointerdown", acquire);
    void lock?.release().catch(() => {});
  };
}
