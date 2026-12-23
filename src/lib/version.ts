export interface VersionInfo {
  version: string;
  build: string;
  /** bản thấp hơn số này bị buộc cập nhật */
  minVersion: string;
}

export type UpdateState = "latest" | "available" | "forced";

export function compareVersions(a: string, b: string) {
  const x = a.split(".").map(Number);
  const y = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    const d = (x[i] || 0) - (y[i] || 0);
    if (d) return d;
  }
  return 0;
}

export function updateState(current: { version: string; build: string }, remote: VersionInfo): UpdateState {
  // chỉ chặn khi máy chủ thật sự có bản đạt minVersion, để đặt nhầm không khoá người dùng
  if (compareVersions(current.version, remote.minVersion) < 0 && compareVersions(remote.version, remote.minVersion) >= 0) return "forced";
  return current.build === remote.build ? "latest" : "available";
}
