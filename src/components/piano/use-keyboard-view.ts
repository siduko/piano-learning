"use client";

import { useState } from "react";
import { centerStart, followStart, windowRange, windowSize, WHITES } from "@/lib/music/keyboard-layout";
import { useSettings } from "@/lib/store/settings";

/**
 * Khoảng phím đang hiện theo mức thu phóng. `range` là khoảng của bài;
 * `notes` là các nốt cần nhìn thấy, bàn phím tự lướt theo khi chúng đổi.
 */
export function useKeyboardView(range: { lo: number; hi: number }, notes: Iterable<number> = []) {
  const zoom = useSettings((s) => s.keyZoom);
  /** bề rộng khối đàn, do PianoDock đo */
  const [width, setWidth] = useState(0);
  const [pos, setPos] = useState<{ start: number | null; key: string }>({ start: null, key: "" });

  const whole = zoom === "full" ? { lo: 21, hi: 108 } : range;
  const count = zoom === "full" ? null : windowSize(range, zoom, width);
  const wanted = [...notes];
  const key = `${count}|${wanted.join()}`;

  let start = 0;
  if (count !== null) {
    const base = pos.start ?? centerStart(count, wanted.length ? wanted : [range.lo, range.hi]);
    start = base;
    // chỉ tự lướt khi nốt cần nhìn (hoặc mức thu phóng) đổi, để không giành lại khi người dùng tự lướt
    if (pos.key !== key) {
      start = followStart(base, count, wanted);
      setPos({ start, key });
    }
  }

  return {
    ...(count === null ? whole : windowRange(start, count)),
    setWidth,
    window:
      count === null
        ? null
        : {
            start,
            count,
            total: WHITES.length,
            pan: (to: number) => setPos({ start: Math.max(0, Math.min(WHITES.length - count, to)), key }),
          },
  };
}

export type KeyboardView = ReturnType<typeof useKeyboardView>;
