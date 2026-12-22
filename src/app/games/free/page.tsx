"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Circle, Play, Square } from "lucide-react";
import { FxCanvas, useEffectsOn, type FxHandle } from "@/components/fx-canvas";
import { GameShell } from "@/components/game-shell";
import { Button } from "@/components/ui/button";
import { unlockAudio } from "@/lib/audio/synth";
import { usePressedKeys } from "@/lib/hooks";
import { pianoInput, type NoteEvent } from "@/lib/input/piano-input";
import { chordName } from "@/lib/music/chords";
import { noteNameVi } from "@/lib/music/theory";
import { useProgress } from "@/lib/store/progress";

const LO = 48;
const HI = 84;
const hue = (midi: number) => `oklch(0.7 0.19 ${((midi % 12) * 30 + 20) % 360})`;

export default function FreePlayPage() {
  const effects = useEffectsOn();
  const pressed = usePressedKeys();
  const [mode, setMode] = useState<"idle" | "record" | "replay">("idle");
  const [count, setCount] = useState(0);
  const fx = useRef<FxHandle>(null);
  const take = useRef<NoteEvent[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const effectsRef = useRef(effects);
  useEffect(() => {
    effectsRef.current = effects;
  }, [effects]);

  const stopReplay = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    pianoInput.releaseAll();
  }, []);

  useEffect(() => {
    const started = performance.now();
    let played = false;
    const off = pianoInput.subscribe((e) => {
      if (e.type !== "on") return;
      played = true;
      if (effectsRef.current) fx.current?.wave(e.midi, hue(e.midi), e.velocity);
    });
    return () => {
      off();
      stopReplay();
      if (played) useProgress.getState().addSeconds(Math.round((performance.now() - started) / 1000));
    };
  }, [stopReplay]);

  useEffect(() => {
    if (mode !== "record") return;
    return pianoInput.subscribe((e) => {
      take.current.push(e);
      if (e.type === "on") setCount((n) => n + 1);
    });
  }, [mode]);

  const replay = () => {
    void unlockAudio();
    const events = take.current;
    if (!events.length) return;
    setMode("replay");
    const t0 = events[0].t;
    for (const e of events) {
      timers.current.push(
        setTimeout(() => (e.type === "on" ? pianoInput.noteOn(e.midi, e.velocity, "screen") : pianoInput.noteOff(e.midi, "screen")), e.t - t0),
      );
    }
    timers.current.push(
      setTimeout(() => {
        stopReplay();
        setMode("idle");
      }, events[events.length - 1].t - t0 + 600),
    );
  };

  const held = [...pressed].sort((a, b) => a - b);
  const chord = chordName(held);

  return (
    <GameShell title="Chơi tự do" lo={LO} hi={HI}>
      <div className="flex flex-wrap items-center gap-2">
        {mode === "record" ? (
          <Button variant="destructive" onClick={() => setMode("idle")}>
            <Square className="size-4" /> Dừng ghi
          </Button>
        ) : (
          <Button
            variant="secondary"
            disabled={mode === "replay"}
            onClick={() => {
              void unlockAudio();
              take.current = [];
              setCount(0);
              setMode("record");
            }}
          >
            <Circle className="size-4 fill-bad text-bad" /> Ghi
          </Button>
        )}
        {mode === "replay" ? (
          <Button
            variant="secondary"
            onClick={() => {
              stopReplay();
              setMode("idle");
            }}
          >
            <Square className="size-4" /> Dừng
          </Button>
        ) : (
          <Button disabled={mode === "record" || count === 0} onClick={replay}>
            <Play className="size-4" /> Phát lại
          </Button>
        )}
        <p className="ml-auto text-sm text-muted-foreground" aria-live="polite">
          {mode === "record" ? `Đang ghi · ${count} nốt` : count ? `Đã ghi ${count} nốt (mất khi rời trang)` : "Nhấn Ghi để lưu lại đoạn bạn đàn"}
        </p>
      </div>

      <div className="relative h-72 overflow-hidden rounded-xl border bg-bed text-white">
        <div className="absolute inset-x-0 top-10 text-center">
          <p key={chord ?? held.join()} className={effects ? "fx-pop text-5xl font-extrabold" : "text-5xl font-extrabold"}>
            {chord ?? (held.length ? held.map((m) => noteNameVi(m)).join(" · ") : "")}
          </p>
          {!held.length ? <p className="text-white/60">Đàn gì cũng được. Giữ 3 phím trở lên để xem tên hợp âm.</p> : null}
        </div>
        <FxCanvas ref={fx} lo={LO} hi={HI} held={() => (effects ? [...pianoInput.down.keys()].map((m) => [m, hue(m)] as [number, string]) : [])} />
      </div>
    </GameShell>
  );
}
