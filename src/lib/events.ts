/**
 * Theme sự kiện theo thứ tự phát hành. Phát hành theme mới = thêm id vào CUỐI mảng
 * (kèm tên, màu ở đây, icon ở components/events và viền trong globals.css).
 */
export const EVENT_IDS = ["classic", "noel", "newyear"] as const;

export type EventId = (typeof EVENT_IDS)[number];

export const LATEST_EVENT: EventId = EVENT_IDS[EVENT_IDS.length - 1];

export const EVENT_NAMES: Record<EventId, string> = {
  classic: "Cơ bản",
  noel: "Noel",
  newyear: "Năm mới",
};

export const EVENT_COLORS: Record<EventId, string[]> = {
  classic: ["var(--hand-right)", "var(--hand-left)", "var(--good)", "var(--warn)", "var(--bad)"],
  noel: ["#c8362b", "#1f8a55", "#e0b23a", "#dfe9f5"],
  newyear: ["#e0a81e", "#d6336c", "#6f42c1", "#1c9fd6", "#f6e27a"],
};

const isEvent = (x: string): x is EventId => (EVENT_IDS as readonly string[]).includes(x);

/** Lựa chọn lạ (bản sao lưu cũ, theme đã gỡ) thì dùng theme mới nhất. */
export const resolveEvent = (choice: string): EventId => (isEvent(choice) ? choice : LATEST_EVENT);

/**
 * Có theme mới phát hành thì chuyển người dùng sang đó đúng một lần.
 * `seen` là theme mới nhất họ đã được chuyển; trả null nếu không cần đổi.
 */
export function themeRelease(seen: string, latest: EventId = LATEST_EVENT) {
  return seen === latest ? null : { eventTheme: latest, themeSeen: latest };
}
