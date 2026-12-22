"use client";

import { useHydrated } from "@/lib/hooks";
import { dayKey, streakDays, useProgress } from "@/lib/store/progress";
import { useSettings } from "@/lib/store/settings";

/** Vòng tiến độ số phút luyện hôm nay. */
export function DailyGoal() {
  const ready = useHydrated();
  const daily = useProgress((s) => s.daily);
  const goal = useSettings((s) => s.dailyGoalMin);
  if (!ready) return null;
  const minutes = Math.round((daily[dayKey()] ?? 0) / 60);
  const ratio = Math.min(1, minutes / goal);
  const c = 2 * Math.PI * 26;
  return (
    <div className="flex items-center gap-3">
      <svg viewBox="0 0 64 64" className="size-16 shrink-0" role="img" aria-label={`Hôm nay ${minutes} trên ${goal} phút`}>
        <circle cx="32" cy="32" r="26" fill="none" stroke="var(--muted)" strokeWidth="8" />
        <circle
          cx="32"
          cy="32"
          r="26"
          fill="none"
          stroke={ratio >= 1 ? "var(--good)" : "var(--hand-right)"}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${c * ratio} ${c}`}
          transform="rotate(-90 32 32)"
          className="transition-[stroke-dasharray] duration-700"
        />
        <text x="32" y="38" textAnchor="middle" fontSize="18" fontWeight="700" fill="currentColor">
          {ratio >= 1 ? "✓" : minutes}
        </text>
      </svg>
      <div className="text-sm">
        <p className="font-semibold">{ratio >= 1 ? "Đã đạt mục tiêu hôm nay!" : `${minutes}/${goal} phút hôm nay`}</p>
        <p className="text-muted-foreground">Chuỗi {streakDays(daily)} ngày 🔥</p>
      </div>
    </div>
  );
}
