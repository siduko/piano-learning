"use client";

import { useEffect, useRef, useState } from "react";
import { GameShell } from "@/components/game-shell";
import { Segmented } from "@/components/segmented";
import { Button } from "@/components/ui/button";
import { blip, unlockAudio } from "@/lib/audio/synth";
import { LIVES, POOLS, newShooter, shoot, tickShooter, type ClefMode, type ShooterState } from "@/lib/games/shooter";
import { pianoInput } from "@/lib/input/piano-input";
import { staffPosition } from "@/lib/music/staff-position";
import { useInsights } from "@/lib/store/insights";
import { useProgress } from "@/lib/store/progress";

const W = 600;
const GAP = 14;
const CLEF_X = 70;

interface Boom {
  id: number;
  x: number;
  y: number;
}

/** Toạ độ dòng dưới cùng của khuông chứa nốt. */
const baseline = (clef: "treble" | "bass", mode: ClefMode) => (mode === "both" && clef === "bass" ? 250 : 110);
const noteY = (midi: number, mode: ClefMode) => {
  const p = staffPosition(midi);
  return baseline(p.clef, mode) - p.step * (GAP / 2);
};
const noteX = (x: number) => CLEF_X + x * (W - CLEF_X - 20);

export default function ShootPage() {
  const [clef, setClef] = useState<ClefMode>("treble");
  const [playing, setPlaying] = useState(false);
  const [state, setState] = useState<ShooterState>(newShooter);
  const [booms, setBooms] = useState<Boom[]>([]);
  const game = useRef<ShooterState>(state);
  const high = useInsights((s) => s.highScores.shoot ?? 0);

  useEffect(() => {
    if (!playing) return;
    const started = performance.now();
    let last = started;
    let raf = 0;
    const frame = (now: number) => {
      const lives = game.current.lives;
      game.current = tickShooter(game.current, Math.min(0.05, (now - last) / 1000), POOLS[clef]);
      last = now;
      if (game.current.lives < lives) blip("bad");
      setState(game.current);
      if (game.current.lives <= 0) {
        useInsights.getState().addHighScore("shoot", game.current.score);
        setPlaying(false);
      } else raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    const off = pianoInput.subscribe((e) => {
      if (e.type !== "on") return;
      const r = shoot(game.current, e.midi);
      game.current = r.state;
      if (!r.hit) return;
      setState(r.state);
      const boom = { id: r.hit.id, x: noteX(r.hit.x), y: noteY(r.hit.midi, clef) };
      setBooms((b) => [...b.slice(-5), boom]);
    });
    return () => {
      cancelAnimationFrame(raf);
      off();
      useProgress.getState().addSeconds(Math.round((performance.now() - started) / 1000));
    };
  }, [playing, clef]);

  const start = () => {
    void unlockAudio();
    game.current = newShooter();
    setState(game.current);
    setBooms([]);
    setPlaying(true);
  };

  const staves: ("treble" | "bass")[] = clef === "both" ? ["treble", "bass"] : [clef];
  const height = clef === "both" ? 300 : 160;
  const over = !playing && state.lives <= 0;

  return (
    <GameShell title="Bắn nốt" lo={36} hi={83}>
      <div data-focus-hide className="flex flex-wrap items-center gap-3">
        <Segmented
          value={clef}
          onChange={(v) => {
            setClef(v);
            setPlaying(false);
          }}
          options={[
            { value: "treble", label: "Khoá Sol" },
            { value: "bass", label: "Khoá Fa" },
            { value: "both", label: "Cả hai" },
          ]}
        />
        <p className="ml-auto text-sm font-semibold tabular-nums">
          Điểm {state.score} · Kỷ lục {high} · {"❤️".repeat(state.lives)}
          {"🤍".repeat(LIVES - state.lives)}
        </p>
      </div>

      <div className="relative rounded-xl border bg-card">
        <svg viewBox={`0 0 ${W} ${height}`} className="w-full" role="img" aria-label="Sân chơi bắn nốt">
          {staves.map((s) => (
            <g key={s}>
              {[0, 1, 2, 3, 4].map((i) => (
                <line key={i} x1="10" x2={W - 10} y1={baseline(s, clef) - i * GAP} y2={baseline(s, clef) - i * GAP} stroke="currentColor" opacity="0.5" />
              ))}
              <text x="14" y={baseline(s, clef) - (s === "treble" ? 8 : 22)} fontSize={s === "treble" ? 62 : 48} fill="currentColor">
                {s === "treble" ? "𝄞" : "𝄢"}
              </text>
            </g>
          ))}
          <line x1={CLEF_X} x2={CLEF_X} y1="10" y2={height - 10} stroke="var(--bad)" strokeWidth="2" strokeDasharray="6 4" />
          {state.flyers.map((f) => {
            const p = staffPosition(f.midi);
            const x = noteX(f.x);
            const y = noteY(f.midi, clef);
            const ledger: number[] = [];
            for (let s = -2; s >= p.step; s -= 2) ledger.push(s);
            for (let s = 10; s <= p.step; s += 2) ledger.push(s);
            const up = p.step < 4;
            const danger = f.x < 0.3;
            return (
              <g key={f.id} style={{ color: danger ? "var(--bad)" : "var(--hand-right)" }}>
                {ledger.map((s) => {
                  const ly = baseline(p.clef, clef) - s * (GAP / 2);
                  return <line key={s} x1={x - 14} x2={x + 14} y1={ly} y2={ly} stroke="currentColor" strokeWidth="1.5" />;
                })}
                <ellipse cx={x} cy={y} rx="9" ry="6.5" fill="currentColor" transform={`rotate(-20 ${x} ${y})`} />
                <line x1={up ? x + 8 : x - 8} x2={up ? x + 8 : x - 8} y1={y} y2={up ? y - 38 : y + 38} stroke="currentColor" strokeWidth="2" />
              </g>
            );
          })}
          {booms.map((b) => (
            <circle key={b.id} cx={b.x} cy={b.y} r="28" fill="none" stroke="var(--good)" strokeWidth="4" className="fx-boom" />
          ))}
        </svg>
        {!playing ? (
          <div className="absolute inset-0 grid place-items-center rounded-xl bg-background/80">
            <div className="text-center">
              {over ? <p className="mb-2 text-xl font-bold">Hết mạng! Bạn bắn được {state.score} nốt</p> : null}
              <Button size="lg" onClick={start}>
                {over ? "Chơi lại" : "Bắt đầu"}
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </GameShell>
  );
}
