"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import { GameShell } from "@/components/game-shell";
import type { FlashKind } from "@/components/piano-keyboard";
import { Segmented } from "@/components/segmented";
import { Button } from "@/components/ui/button";
import { blip, playNote, unlockAudio } from "@/lib/audio/synth";
import { EAR_POOLS, checkNote, extend, newSequence, type EarLevel } from "@/lib/games/ear";
import { pianoInput } from "@/lib/input/piano-input";
import { useInsights } from "@/lib/store/insights";
import { useProgress } from "@/lib/store/progress";
import { cn } from "@/lib/utils";

const STEP_MS = 600;
type Phase = "idle" | "listen" | "answer" | "over";

export default function EarPage() {
  const [level, setLevel] = useState<EarLevel>("easy");
  const [phase, setPhase] = useState<Phase>("idle");
  const [seq, setSeq] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const [lives, setLives] = useState(3);
  const [best, setBest] = useState(0);
  const [message, setMessage] = useState("");
  const [flashes, setFlashes] = useState<Map<number, FlashKind>>(new Map());
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const startedAt = useRef(0);
  const high = useInsights((s) => s.highScores.ear ?? 0);

  const clear = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);
  const later = useCallback((ms: number, fn: () => void) => void timers.current.push(setTimeout(fn, ms)), []);
  useEffect(() => clear, [clear]);

  const listen = useCallback(
    (notes: number[], delay = 400) => {
      clear();
      setPhase("listen");
      setIndex(0);
      setFlashes(new Map());
      notes.forEach((m, i) => later(delay + i * STEP_MS, () => void playNote(m, 88, undefined, 0.5)));
      later(delay + notes.length * STEP_MS, () => setPhase("answer"));
    },
    [clear, later],
  );

  const start = () => {
    void unlockAudio();
    const first = newSequence(EAR_POOLS[level]);
    startedAt.current = performance.now();
    setSeq(first);
    setLives(3);
    setBest(0);
    setMessage("");
    listen(first);
  };

  useEffect(() => {
    if (phase !== "answer") return;
    return pianoInput.subscribe((e) => {
      if (e.type !== "on") return;
      const result = checkNote(seq, index, e.midi);
      setFlashes(new Map([[e.midi, result === "wrong" ? "extra" : "perfect"]]));
      if (result === "next") setIndex(index + 1);
      else if (result === "complete") {
        const longer = extend(seq, EAR_POOLS[level]);
        setBest(seq.length);
        useInsights.getState().addHighScore("ear", seq.length);
        setMessage("Chính xác! Thêm một nốt.");
        setSeq(longer);
        listen(longer, 900);
      } else {
        blip("bad");
        setLives(lives - 1);
        if (lives <= 1) {
          setPhase("over");
          setMessage("Hết lượt.");
          useProgress.getState().addSeconds(Math.round((performance.now() - startedAt.current) / 1000));
        } else {
          setMessage("Chưa đúng, nghe lại nhé.");
          listen(seq, 900);
        }
      }
    });
  }, [phase, seq, index, level, lives, listen]);

  const running = phase === "listen" || phase === "answer";

  return (
    <GameShell title="Luyện tai" lo={60} hi={72} flashes={flashes} marks={running && seq.length ? new Map([[seq[0], { hand: "right" }]]) : undefined}>
      <div data-focus-hide className="flex flex-wrap items-center gap-3">
        <Segmented
          value={level}
          onChange={(v) => {
            clear();
            setLevel(v);
            setPhase("idle");
          }}
          options={[
            { value: "easy", label: "Dễ · 5 nốt" },
            { value: "medium", label: "Vừa · 8 nốt" },
            { value: "hard", label: "Khó · cả phím đen" },
          ]}
        />
        <p className="ml-auto text-sm font-semibold tabular-nums">
          Dài nhất {best} · Kỷ lục {high} · {"❤️".repeat(lives)}
          {"🤍".repeat(3 - lives)}
        </p>
      </div>

      <div className="grid min-h-48 place-items-center gap-3 rounded-xl border bg-card p-6 text-center">
        <p className="text-lg font-semibold" aria-live="polite">
          {phase === "idle" ? "Nghe rồi đánh lại. Phím đầu tiên được tô sẵn." : phase === "listen" ? "Đang phát, nghe kỹ…" : phase === "answer" ? "Đến lượt bạn" : message}
        </p>
        {running ? (
          <>
            <div className="flex flex-wrap justify-center gap-2" aria-hidden="true">
              {seq.map((_, i) => (
                <span key={i} className={cn("size-5 rounded-full border-2 transition-colors", phase === "answer" && i < index ? "border-good bg-good" : "border-border", phase === "listen" && "animate-pulse bg-muted")} />
              ))}
            </div>
            <p className="min-h-5 text-sm text-muted-foreground">{message}</p>
            <Button variant="secondary" disabled={phase !== "answer"} onClick={() => listen(seq, 100)}>
              <Volume2 className="size-4" /> Nghe lại
            </Button>
          </>
        ) : (
          <Button size="lg" onClick={start}>
            {phase === "over" ? "Chơi lại" : "Bắt đầu"}
          </Button>
        )}
      </div>
    </GameShell>
  );
}
