/**
 * Nhịp gọi đều kể cả khi tab bị ẩn: requestAnimationFrame dừng hẳn, còn setInterval
 * của trang bị bóp xuống 1 lần/giây, nên đặt đồng hồ trong Web Worker.
 */
export function startTicker(fn: () => void, ms: number): () => void {
  try {
    const url = URL.createObjectURL(new Blob([`setInterval(() => postMessage(0), ${ms})`], { type: "text/javascript" }));
    const worker = new Worker(url);
    URL.revokeObjectURL(url);
    worker.onmessage = fn;
    return () => worker.terminate();
  } catch {
    const id = setInterval(fn, ms);
    return () => clearInterval(id);
  }
}
