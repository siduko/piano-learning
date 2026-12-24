import { describe, expect, it, vi } from "vitest";
import { PracticeEngine, type JudgeEvent } from "../src/lib/engine/practice-engine";
import { buildPiece } from "../src/lib/music/dsl";

const piece = buildPiece({ id: "e", title: "E", level: 1, bpm: 60, rh: "C4:q D4:q E4:q F4:q" });

function press(offsetMs: number) {
  const events: JudgeEvent[] = [];
  const engine = new PracticeEngine(
    { piece, mode: "play", hands: "both", tempoPct: 100, metronome: false, loop: null, repeat: false, latencyMs: 0, metronomeVol: 0, midiOutId: "", demoToPiano: false },
    { onJudge: (e) => events.push(e) },
  );
  const now = vi.spyOn(performance, "now").mockReturnValue(1000);
  engine.start();
  now.mockRestore();
  // 4 phách đếm vào ở 60 bpm + 60ms đệm
  engine.handleInput({ type: "on", midi: 60, velocity: 90, t: 5060 + offsetMs, source: "midi" });
  return events;
}

describe("nốt đầu bấm sớm", () => {
  it("trong cửa sổ chấm thì vẫn được tính", () => {
    expect(press(-60)).toMatchObject([{ kind: "hit", grade: "perfect" }]);
    expect(press(-200)).toMatchObject([{ kind: "hit", grade: "ok" }]);
  });
  it("sớm quá cửa sổ thì bỏ qua", () => {
    expect(press(-400)).toEqual([]);
  });
});
