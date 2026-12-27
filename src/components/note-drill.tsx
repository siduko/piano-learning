"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { FlashKind, KeyMark } from "@/components/piano-keyboard";
import { PianoDock } from "@/components/piano/piano-dock";
import { useKeyboardView } from "@/components/piano/use-keyboard-view";
import { SheetMusic } from "@/components/sheet-music";
import { blip, unlockAudio } from "@/lib/audio/synth";
import { drillStatKey, type DrillConfig } from "@/lib/curriculum";
import { usePressedKeys } from "@/lib/hooks";
import { pianoInput } from "@/lib/input/piano-input";
import { buildPiece } from "@/lib/music/dsl";
import { autoRange } from "@/lib/music/keyboard-layout";
import { INTERVALS, noteName, noteNameVi } from "@/lib/music/theory";
import { useProgress } from "@/lib/store/progress";
import { useSettings } from "@/lib/store/settings";

interface Question {
  /** các nốt cần bấm (đồng thời với chord) */
  targets: number[];
  prompt: string;
  sub?: string;
  /** hiển thị trên khuông */
  show?: { midi: number[]; clef: "treble" | "bass" };
  anyOctave: boolean;
  /** trả lời bằng nút thay vì bấm đàn */
  choices?: string[];
  answer?: string;
}

const WHITE_PITCHES = [60, 62, 64, 65, 67, 69, 71];

function pick<T>(arr: T[]) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function makeQuestion(d: DrillConfig, prev?: Question): Question {
  for (let tries = 0; tries < 8; tries++) {
    const q = build(d);
    if (!prev || q.prompt !== prev.prompt || q.sub !== prev.sub) return q;
  }
  return build(d);
}

function build(d: DrillConfig): Question {
  const clef = d.clef ?? "treble";
  const fifths = d.fifths ?? 0;
  if (d.kind === "staff") {
    const m = pick(d.pool);
    return { targets: [m], prompt: "Nốt này là phím nào?", show: { midi: [m], clef }, anyOctave: false };
  }
  if (d.kind === "name") {
    const m = pick(d.pool);
    return {
      targets: [m],
      prompt: `Bấm nốt ${noteNameVi(m, fifths)} (${noteName(m, fifths, false)})`,
      sub: d.anyOctave ? "Ở bất kỳ quãng tám nào" : `Quãng tám ${Math.floor(m / 12) - 1}`,
      anyOctave: !!d.anyOctave,
    };
  }
  if (d.kind === "letter") {
    const m = pick(d.pool);
    return {
      targets: [m],
      prompt: `Bấm nốt ${noteName(m, fifths, false)}`,
      sub: d.anyOctave ? "Ở bất kỳ quãng tám nào" : `Quãng tám ${Math.floor(m / 12) - 1}`,
      anyOctave: !!d.anyOctave,
    };
  }
  if (d.kind === "convert") {
    const m = pick(d.pool);
    const toLetter = Math.random() < 0.5;
    const name = (n: number) => (toLetter ? noteName(n, 0, false) : noteNameVi(n));
    return {
      targets: [],
      prompt: toLetter ? `${noteNameVi(m)} là chữ nào?` : `${noteName(m, 0, false)} đọc là gì?`,
      choices: WHITE_PITCHES.map(name),
      answer: name(m),
      anyOctave: true,
    };
  }
  if (d.kind === "interval") {
    const root = pick(d.pool);
    const iv = pick(d.intervals ?? [4, 7]);
    return {
      targets: [root + iv],
      prompt: `${INTERVALS[iv] ?? `${iv} nửa cung`} đi lên`,
      sub: `từ nốt ${noteNameVi(root)} (${noteName(root, 0)}) — ${iv} nửa cung`,
      show: { midi: [root], clef: root < 60 ? "bass" : "treble" },
      anyOctave: false,
    };
  }
  const root = pick(d.pool);
  const kind = pick(d.chords ?? ["maj"]);
  const third = kind === "maj" ? 4 : 3;
  return {
    targets: [root, root + third, root + 7],
    prompt: `Hợp âm ${noteNameVi(root)} ${kind === "maj" ? "trưởng" : "thứ"} (${noteName(root, 0, false)}${kind === "min" ? "m" : ""})`,
    sub: "Bấm đồng thời 3 nốt: gốc – quãng 3 – quãng 5",
    anyOctave: true,
  };
}

export function NoteDrill({ drill, onNext }: { drill: DrillConfig; onNext?: () => void }) {
  const rounds = drill.rounds ?? 10;
  const labels = useSettings((s) => s.noteLabels);
  const best = useProgress((s) => s.pieces[drillStatKey(drill.id)]?.best);
  const addAttempt = useProgress((s) => s.addAttempt);
  const saveDrillRun = useProgress((s) => s.saveDrillRun);
  // làm tiếp câu đang dở (component chỉ dựng sau khi tiến độ đã nạp)
  const [saved] = useState(() => useProgress.getState().drillRun[drill.id]);
  const pressed = usePressedKeys();

  const [q, setQ] = useState<Question>(() => makeQuestion(drill));
  const [index, setIndex] = useState(saved && saved.index < rounds ? saved.index : 0);
  const [firstTry, setFirstTry] = useState(saved && saved.index < rounds ? saved.firstTry : 0);
  const [wrongNow, setWrongNow] = useState(0);
  const [done, setDone] = useState<{ score: number; seconds: number } | null>(null);
  const [flash, setFlash] = useState<Map<number, FlashKind>>(new Map());
  const started = useRef(0);

  const range = useMemo(() => {
    const all = drill.kind === "chord" || drill.kind === "interval" ? [...drill.pool, Math.max(...drill.pool) + 12] : drill.pool;
    const lo = Math.min(...all);
    const hi = Math.max(...all) + (drill.kind === "interval" ? 12 : 0);
    return autoRange(lo, hi);
  }, [drill]);

  const reset = useCallback(() => {
    setQ(makeQuestion(drill));
    setIndex(0);
    setFirstTry(0);
    setWrongNow(0);
    setDone(null);
    started.current = performance.now();
    saveDrillRun(drill.id, null);
  }, [drill, saveDrillRun]);

  useEffect(() => {
    started.current = performance.now() - (saved?.seconds ?? 0) * 1000;
  }, [saved]);

  const advance = useCallback(
    (correctFirst: boolean) => {
      const nextFirst = firstTry + (correctFirst ? 1 : 0);
      const spent = Math.round((performance.now() - started.current) / 1000);
      saveDrillRun(drill.id, index + 1 >= rounds ? null : { index: index + 1, firstTry: nextFirst, seconds: spent });
      if (index + 1 >= rounds) {
        const score = Math.round((nextFirst / rounds) * 100);
        const seconds = spent;
        setFirstTry(nextFirst);
        setDone({ score, seconds });
        blip("done");
        addAttempt({
          pieceId: drillStatKey(drill.id),
          title: drill.title,
          at: Date.now(),
          mode: "drill",
          score,
          tempoPct: 100,
          tags: drill.kind === "staff" ? ["reading"] : drill.kind === "chord" ? ["chords"] : ["reading"],
          seconds,
        });
        return;
      }
      setFirstTry(nextFirst);
      setIndex(index + 1);
      setWrongNow(0);
      setQ((prev) => makeQuestion(drill, prev));
    },
    [firstTry, index, rounds, drill, addAttempt, saveDrillRun],
  );

  const qRef = useRef(q);
  const stateRef = useRef({ wrongNow, done, advance });
  useEffect(() => {
    qRef.current = q;
    stateRef.current = { wrongNow, done, advance };
  });

  useEffect(
    () =>
      pianoInput.subscribe((e) => {
        if (e.type !== "on") return;
        const { done: finished, advance: adv, wrongNow: w } = stateRef.current;
        if (finished) return;
        const cur = qRef.current;
        if (cur.choices) return;
        const match = (m: number, t: number) => (cur.anyOctave ? m % 12 === t % 12 : m === t);
        const ok = cur.targets.some((t) => match(e.midi, t));
        const flashKey = e.midi;
        if (!ok) {
          setFlash(new Map([[flashKey, "extra"]]));
          setWrongNow((n) => n + 1);
          blip("bad");
          setTimeout(() => setFlash(new Map()), 260);
          return;
        }
        // hợp âm: cần đủ các lớp cao độ đang được giữ
        const held = new Set([...pianoInput.down.keys()].map((m) => m % 12));
        const all = cur.targets.every((t) => (cur.anyOctave ? held.has(t % 12) : pianoInput.down.has(t)));
        setFlash(new Map([[flashKey, "perfect"]]));
        setTimeout(() => setFlash(new Map()), 260);
        if (all) {
          blip("ok");
          setTimeout(() => adv(w === 0), 180);
        }
      }),
    [],
  );

  const piece = useMemo(() => {
    if (!q.show) return null;
    const { midi, clef } = q.show;
    const name = (m: number) => noteName(m, 0);
    const text = `${midi.map(name).join("+")}:w`;
    return buildPiece({ id: "q", title: "", level: 1, bpm: 60, fifths: drill.fifths, ...(clef === "treble" ? { rh: text } : { lh: text }) });
  }, [q, drill.fifths]);

  const hints = useMemo(() => {
    const m = new Map<number, KeyMark>();
    if (wrongNow >= 2) q.targets.forEach((t) => m.set(t, { hand: "right" }));
    return m;
  }, [wrongNow, q]);
  const kb = useKeyboardView(range, hints.size ? hints.keys() : pressed);

  const choose = (c: string) => {
    if (c === q.answer) {
      blip("ok");
      advance(wrongNow === 0);
    } else {
      blip("bad");
      setWrongNow((n) => n + 1);
    }
  };

  if (done) {
    return (
      <div data-focus-root className="space-y-4 rounded-xl border bg-card p-6 text-center">
        <CheckCircle2 className="mx-auto size-10 text-good" />
        <p className="text-2xl font-bold">{done.score}%</p>
        <p className="text-sm text-muted-foreground">
          {firstTry}/{rounds} nốt đúng ngay lần đầu · {done.seconds}s
          {done.score >= 80 ? " — đạt yêu cầu!" : " — cần ≥ 80% để hoàn thành, thử lại nhé."}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button variant={onNext && done.score >= 80 ? "outline" : "default"} onClick={reset}>
            <RotateCcw className="size-4" /> Làm lại
          </Button>
          {onNext ? (
            <Button variant={done.score >= 80 ? "default" : "outline"} onClick={onNext}>
              Bài kiểm tra tiếp <ArrowRight className="size-4" />
            </Button>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div data-focus-root className="space-y-3 rounded-xl border bg-card p-4" onPointerDown={() => void unlockAudio()}>
      <div data-focus-hide className="flex items-center justify-between gap-3 text-sm">
        <span className="font-medium">
          Câu {index + 1}/{rounds}
        </span>
        <Progress value={(index / rounds) * 100} className="h-2 flex-1" />
        <span className="text-muted-foreground">{best ? `Kỷ lục ${best}%` : ""}</span>
      </div>

      <div data-focus-sheet className="grid content-center items-center gap-3 md:grid-cols-[minmax(0,260px)_1fr]">
        {piece ? <SheetMusic piece={piece} compact className="rounded-lg bg-background/50" /> : null}
        <div className="text-center md:text-left">
          <p className="text-xl font-semibold">{q.prompt}</p>
          {q.sub ? <p className="text-sm text-muted-foreground">{q.sub}</p> : null}
          {wrongNow > 0 ? (
            <p className="mt-1 flex items-center justify-center gap-1 text-sm text-bad md:justify-start">
              <XCircle className="size-4" /> Chưa đúng{wrongNow >= 2 ? (q.choices ? " — đáp án đúng đã sáng lên" : " — phím đúng đã sáng lên") : ", thử lại"}
            </p>
          ) : null}
        </div>
      </div>

      {q.choices ? (
        <div className="flex flex-wrap justify-center gap-2">
          {q.choices.map((c) => (
            <Button key={c} size="lg" variant={wrongNow >= 2 && c === q.answer ? "default" : "outline"} className="min-w-14 text-lg" onClick={() => choose(c)}>
              {c}
            </Button>
          ))}
        </div>
      ) : (
        <PianoDock view={kb} marks={hints} flashes={flash} pressed={pressed} labels={drill.kind === "letter" ? "blank" : labels} height={140} />
      )}
    </div>
  );
}
