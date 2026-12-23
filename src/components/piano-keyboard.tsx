"use client";

import { memo, useMemo } from "react";
import { cn } from "@/lib/utils";
import { layoutKeyboard } from "@/lib/music/keyboard-layout";
import { isBlack, noteName, noteNameVi } from "@/lib/music/theory";
import type { NoteLabels } from "@/lib/store/settings";
import type { Hand } from "@/lib/music/types";

export interface KeyMark {
  hand: Hand;
  finger?: number;
  done?: boolean;
}
export type FlashKind = "perfect" | "good" | "ok" | "miss" | "extra";

interface Props {
  lo: number;
  hi: number;
  marks?: Map<number, KeyMark>;
  flashes?: Map<number, FlashKind>;
  pressed?: Set<number>;
  /** "blank": không ghi gì, kể cả Đô (dùng khi đố tên nốt) */
  labels?: NoteLabels | "blank";
  showFingers?: boolean;
  interactive?: boolean;
  onDown?: (midi: number) => void;
  onUp?: (midi: number) => void;
  className?: string;
  /** chiều cao (px hoặc giá trị CSS) */
  height?: number | string;
  /** các phím được tô màu tuỳ ý (dùng cho hình minh hoạ bài học) */
  accents?: Map<number, string>;
}

const HAND_BG: Record<Hand, string> = {
  right: "bg-hand-right text-hand-ink",
  left: "bg-hand-left text-hand-ink",
};
const FLASH_BG: Record<FlashKind, string> = {
  perfect: "bg-good",
  good: "bg-good",
  ok: "bg-warn",
  miss: "bg-bad",
  extra: "bg-bad",
};

function PianoKeyboardBase({
  lo,
  hi,
  marks,
  flashes,
  pressed,
  labels = "letter",
  showFingers = true,
  interactive = true,
  onDown,
  onUp,
  className,
  height = 150,
  accents,
}: Props) {
  const layout = useMemo(() => layoutKeyboard(lo, hi), [lo, hi]);
  const whites = layout.keys.filter((k) => !k.black);
  const blacks = layout.keys.filter((k) => k.black);

  const labelFor = (midi: number) => {
    if (labels === "blank") return "";
    const isC = midi % 12 === 0;
    if (labels === "none") return isC ? noteName(midi, 0) : "";
    if (labels === "solfege") return isC ? `${noteNameVi(midi)}${Math.floor(midi / 12) - 1}` : noteNameVi(midi);
    return isC ? noteName(midi, 0) : noteName(midi, 0, false);
  };

  const render = (k: (typeof layout.keys)[number]) => {
    const mark = marks?.get(k.midi);
    const flash = flashes?.get(k.midi);
    const down = pressed?.has(k.midi);
    const accent = accents?.get(k.midi);
    const black = k.black;
    const state = flash
      ? FLASH_BG[flash]
      : mark?.done
        ? "bg-good text-black/80"
        : mark
          ? HAND_BG[mark.hand]
          : down
            ? "bg-neutral-400 text-black"
            : "";
    return (
      <div
        key={k.midi}
        data-midi={k.midi}
        onPointerDown={
          interactive
            ? (e) => {
                e.preventDefault();
                onDown?.(k.midi);
                // nghe trên window: phím có thể bị lướt khỏi màn hình khi ngón tay còn giữ
                const id = e.pointerId;
                const release = (ev: PointerEvent) => {
                  if (ev.pointerId !== id) return;
                  window.removeEventListener("pointerup", release);
                  window.removeEventListener("pointercancel", release);
                  onUp?.(k.midi);
                };
                window.addEventListener("pointerup", release);
                window.addEventListener("pointercancel", release);
              }
            : undefined
        }
        className={cn(
          "absolute top-0 flex select-none flex-col items-center justify-end border text-[10px] font-medium transition-colors duration-75",
          interactive && "cursor-pointer",
          black
            ? "z-10 rounded-b-md border-black bg-neutral-900 pb-1 text-neutral-300"
            : "rounded-b-md border-neutral-400/70 bg-white pb-2 text-neutral-500",
          state,
          down && !state && (black ? "bg-neutral-700" : "bg-neutral-200"),
        )}
        style={{
          left: `${k.left}%`,
          width: `${k.width}%`,
          height: black ? "62%" : "100%",
          backgroundColor: accent && !state ? accent : undefined,
          boxShadow: down ? "inset 0 -3px 6px rgb(0 0 0 / 0.25)" : undefined,
        }}
      >
        {showFingers && mark?.finger ? (
          <span className="absolute top-1 rounded-full bg-black/55 px-1.5 text-[11px] font-bold text-white">
            {mark.finger}
          </span>
        ) : null}
        <span className="pointer-events-none leading-none">{labelFor(k.midi)}</span>
      </div>
    );
  };

  return (
    <div
      className={cn("no-touch-action relative w-full overflow-hidden rounded-md border-x-8 border-b-8 border-t-4 border-bed bg-bed", className)}
      style={{ height }}
      role="group"
      aria-label="Bàn phím piano"
    >
      <div className="relative h-full w-full">
        {whites.map(render)}
        {blacks.map(render)}
      </div>
    </div>
  );
}

export const PianoKeyboard = memo(PianoKeyboardBase);
export { isBlack };
