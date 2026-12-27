"use client";

import { memo, useEffect, useState } from "react";
import type { KeyMark } from "@/components/piano-keyboard";
import { pianoInput } from "@/lib/input/piano-input";
import { layoutKeyboard } from "@/lib/music/keyboard-layout";
import { describeKey, directions, keyLabel } from "@/lib/music/locate";
import { cn } from "@/lib/utils";

const LAYOUT = layoutKeyboard(21, 108);

interface Props {
  /** khoảng phím đang hiện trên đàn lớn */
  lo: number;
  hi: number;
  marks?: Map<number, KeyMark>;
  pressed?: Set<number>;
  /** đang đố tên nốt: không ghi tên, không chỉ đường */
  blank?: boolean;
}

/** Đàn 88 phím thu nhỏ: cho biết phím trên màn hình nằm ở đâu trên đàn thật. */
function KeyMapBase({ lo, hi, marks, pressed, blank }: Props) {
  const [last, setLast] = useState<number | null>(null);
  useEffect(() => pianoInput.subscribe((e) => e.type === "on" && setLast(e.midi)), []);

  const targets = [...(marks ?? [])].filter(([, m]) => !m.done).map(([midi]) => midi).sort((a, b) => a - b);
  const from = LAYOUT.byMidi.get(lo);
  const to = LAYOUT.byMidi.get(hi);

  let text = "Bấm một phím trên đàn để xem nó nằm ở đâu.";
  if (targets.length === 1) {
    const [t] = targets;
    text = `Cần bấm ${keyLabel(t)}: ${describeKey(t)}.`;
    if (last !== null && last !== t) text += ` Từ phím bạn vừa bấm, ${directions(last, t)}.`;
  } else if (targets.length) {
    text = `Cần bấm: ${targets.map(keyLabel).join(", ")}.`;
  } else if (last !== null) {
    text = `Vừa bấm ${keyLabel(last)}: ${describeKey(last)}.`;
  }

  return (
    <div data-key-map className="space-y-0.5">
      <div className="relative h-7 w-full overflow-hidden rounded-sm border border-bed bg-white" aria-hidden="true">
        {LAYOUT.keys.map((k) => {
          const mark = marks?.get(k.midi);
          return (
            <div
              key={k.midi}
              className={cn(
                "absolute top-0 border-r border-neutral-300",
                k.black ? "z-10 h-[60%] border-0 bg-neutral-900" : "h-full",
                k.midi === 60 && !blank && "bg-neutral-300",
                pressed?.has(k.midi) && "bg-neutral-500",
                mark && (mark.done ? "bg-good" : mark.hand === "left" ? "bg-hand-left" : "bg-hand-right"),
              )}
              style={{ left: `${k.left}%`, width: `${k.width}%` }}
            />
          );
        })}
        {!blank
          ? LAYOUT.keys
              .filter((k) => k.midi % 12 === 0)
              .map((k) => (
                <span key={k.midi} className="pointer-events-none absolute bottom-0 z-20 text-[8px] leading-none text-neutral-600" style={{ left: `${k.left}%` }}>
                  {k.midi === 60 ? "C4●" : `C${k.midi / 12 - 1}`}
                </span>
              ))
          : null}
        {from && to ? (
          <div
            className="pointer-events-none absolute inset-y-0 z-20 border-2 border-foreground/70"
            style={{ left: `${from.left}%`, width: `${to.left + to.width - from.left}%` }}
          />
        ) : null}
      </div>
      {!blank ? (
        <p aria-live="polite" className="truncate text-xs text-muted-foreground" title={text}>
          {text}
        </p>
      ) : null}
    </div>
  );
}

export const KeyMap = memo(KeyMapBase);
