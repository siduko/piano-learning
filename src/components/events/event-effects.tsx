"use client";

import { useEffectsOn } from "@/components/fx-canvas";
import { EVENT_LOOKS, useEventTheme } from "./use-event";

/** Hạt rơi theo sự kiện. Vị trí suy ra từ chỉ số để render ổn định. */
export function EventParticles({ count = 18 }: { count?: number }) {
  const event = useEventTheme();
  const effects = useEffectsOn();
  const Glyph = EVENT_LOOKS[event].particle;
  if (!effects || !Glyph) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
      {Array.from({ length: count }, (_, i) => (
        <Glyph
          key={i}
          className="event-particle"
          style={{
            left: `${(i * 61.8) % 100}%`,
            width: 10 + (i % 3) * 5,
            height: 10 + (i % 3) * 5,
            animationDelay: `${-(i * 1.7)}s`,
            animationDuration: `${12 + (i % 7) * 2}s`,
          }}
        />
      ))}
    </div>
  );
}
