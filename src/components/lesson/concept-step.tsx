"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { LessonVisual } from "@/components/lesson-visual";
import type { FlashKind, KeyMark } from "@/components/piano-keyboard";
import { PianoDock } from "@/components/piano/piano-dock";
import { useKeyboardView } from "@/components/piano/use-keyboard-view";
import { SheetMusic } from "@/components/sheet-music";
import { Button } from "@/components/ui/button";
import { blip, unlockAudio } from "@/lib/audio/synth";
import type { Concept } from "@/lib/curriculum";
import { usePressedKeys } from "@/lib/hooks";
import { pianoInput } from "@/lib/input/piano-input";
import { initialTask, pressTask, taskHints, type Task } from "@/lib/lesson/task";
import { buildPiece } from "@/lib/music/dsl";
import { autoRange } from "@/lib/music/keyboard-layout";
import { groupByOnset, pieceRange } from "@/lib/music/piece-utils";
import type { Piece } from "@/lib/music/types";

function buildTask(c: Concept): { task: Task; lo: number; hi: number; piece: Piece | null } | null {
  const v = c.visual;
  if (!v) return null;
  if (v.type === "keys") {
    const accents = (v.accents ?? []).map((a) => a.midi);
    if (c.task) return { task: { kind: "find", reveal: false, ...c.task }, lo: 48, hi: 72, piece: null };
    if (!accents.length) return null;
    return { task: { kind: "find", prompt: "Bấm mọi phím được tô màu", options: [accents], reveal: true }, lo: v.lo, hi: v.hi, piece: null };
  }
  const piece = buildPiece({ id: "task", title: "", level: 1, bpm: 60, rh: v.rh, lh: v.lh, fifths: v.fifths, timeSig: v.ts });
  const steps = groupByOnset([...piece.notes].sort((a, b) => a.start - b.start || a.midi - b.midi)).map((g) => g.notes.map((n) => n.midi));
  const { lo, hi } = pieceRange(piece);
  return { task: { kind: "play", prompt: "Bấm lần lượt các nốt trên khuông", steps }, ...autoRange(lo, hi), piece };
}

export function ConceptStep({ concept, onSolved }: { concept: Concept; onSolved: () => void }) {
  const built = useMemo(() => buildTask(concept), [concept]);
  return (
    <div className="space-y-5">
      <h2 className="text-3xl font-extrabold leading-tight md:text-4xl">{concept.title}</h2>
      <p className="max-w-2xl text-lg leading-relaxed">{concept.body}</p>
      {built ? (
        <Challenge {...built} caption={concept.visual?.caption} onSolved={onSolved} />
      ) : concept.visual ? (
        <LessonVisual v={concept.visual} />
      ) : null}
    </div>
  );
}

function Challenge({
  task,
  lo,
  hi,
  piece,
  caption,
  onSolved,
}: {
  task: Task;
  lo: number;
  hi: number;
  piece: Piece | null;
  caption?: string;
  onSolved: () => void;
}) {
  const [state, setState] = useState(initialTask);
  const [flash, setFlash] = useState<Map<number, FlashKind>>(new Map());
  const pressed = usePressedKeys();
  const latest = useRef(state);
  const solved = useRef(onSolved);
  useEffect(() => {
    solved.current = onSolved;
  }, [onSolved]);

  useEffect(
    () =>
      pianoInput.subscribe((e) => {
        if (e.type !== "on" || latest.current.done) return;
        const prev = latest.current;
        const next = pressTask(task, prev, e.midi);
        if (next === prev) return;
        latest.current = next;
        setState(next);
        const wrong = next.wrong > prev.wrong;
        setFlash(new Map([[e.midi, wrong ? "extra" : "perfect"]]));
        setTimeout(() => setFlash(new Map()), 260);
        if (next.done) {
          blip("done");
          solved.current();
        } else if (wrong) blip("bad");
      }),
    [task],
  );

  const reset = () => {
    latest.current = initialTask;
    setState(initialTask);
  };

  const marks = new Map<number, KeyMark>();
  taskHints(task, state).forEach((m) => marks.set(m, { hand: "right" }));
  state.found.forEach((m) => marks.set(m, { hand: "right", done: true }));
  if (state.done && task.kind === "find") task.options.forEach((o) => o.forEach((m) => marks.set(m, { hand: "right", done: true })));

  const kb = useKeyboardView({ lo, hi }, marks.size ? marks.keys() : pressed);
  const progress = task.kind === "play" ? `${state.step}/${task.steps.length} nốt` : null;

  return (
    <div data-focus-root className="space-y-3" onPointerDown={() => void unlockAudio()}>
      <div data-focus-sheet className="flex flex-col justify-center gap-3">
      {piece ? <SheetMusic piece={piece} compact className="rounded-md border bg-card px-2" /> : null}
      <div aria-live="polite" className="flex min-h-9 flex-wrap items-center gap-3">
        <p className="font-semibold">{state.done ? "Đúng rồi!" : task.prompt}</p>
        <p className="text-sm text-muted-foreground">
          {state.done
            ? caption
            : state.wrong >= 2
              ? "Chưa đúng. Phím cần bấm đã sáng lên."
              : state.wrong === 1
                ? "Chưa đúng, thử lại."
                : progress}
        </p>
        {state.done ? (
          <Button size="sm" variant="ghost" onClick={reset}>
            <RotateCcw className="size-4" /> Làm lại
          </Button>
        ) : null}
      </div>
      </div>
      <PianoDock
        view={kb}
        height={170}
        labels={task.kind === "find" && !task.reveal && !state.done ? "blank" : "solfege"}
        marks={marks}
        flashes={flash}
        pressed={pressed}
      />
    </div>
  );
}
