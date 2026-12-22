"use client";

import { useMemo } from "react";
import { PianoKeyboard } from "@/components/piano-keyboard";
import { SheetMusic } from "@/components/sheet-music";
import type { Visual } from "@/lib/curriculum";
import { buildPiece } from "@/lib/music/dsl";

export function LessonVisual({ v }: { v: Visual }) {
  const piece = useMemo(
    () =>
      v.type === "staff"
        ? buildPiece({ id: "visual", title: "", level: 1, bpm: 60, rh: v.rh, lh: v.lh, fifths: v.fifths, timeSig: v.ts })
        : null,
    [v],
  );
  return (
    <figure className="overflow-hidden rounded-xl border bg-card">
      {v.type === "keys" ? (
        <div className="p-3">
          <PianoKeyboard
            lo={v.lo}
            hi={v.hi}
            interactive
            labels="solfege"
            height={130}
            accents={new Map((v.accents ?? []).map((a) => [a.midi, a.color]))}
            onDown={(m) => import("@/lib/input/piano-input").then(({ pianoInput }) => pianoInput.noteOn(m, 90, "screen"))}
            onUp={(m) => import("@/lib/input/piano-input").then(({ pianoInput }) => pianoInput.noteOff(m, "screen"))}
          />
        </div>
      ) : piece ? (
        <SheetMusic piece={piece} compact className="px-2" />
      ) : null}
      {v.caption ? <figcaption className="border-t bg-muted/40 px-3 py-2 text-xs text-muted-foreground">{v.caption}</figcaption> : null}
    </figure>
  );
}
