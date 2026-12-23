"use client";

import { useEventTheme } from "@/components/events/use-event";
import { EVENT_COLORS } from "@/lib/events";

/** Pháo giấy thuần CSS. Vị trí suy ra từ chỉ số để render ổn định. */
export function Confetti({ count = 90 }: { count?: number }) {
  const colors = EVENT_COLORS[useEventTheme()];
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60] overflow-hidden">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={{
            left: `${(i * 61.8) % 100}%`,
            background: colors[i % colors.length],
            animationDelay: `${(i % 12) * 0.07}s`,
            animationDuration: `${2 + (i % 7) * 0.22}s`,
          }}
        />
      ))}
    </div>
  );
}
