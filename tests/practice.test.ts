import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PracticeEngine, type EngineConfig, type FinishResult } from "../src/lib/engine/practice-engine";
import { buildPiece } from "../src/lib/music/dsl";
import { useProgress } from "../src/lib/store/progress";

const piece = buildPiece({ id: "p", title: "P", level: 1, bpm: 60, rh: "C4:w | D4:w", lh: "C3:w | D3:w" });

const config = (patch: Partial<EngineConfig> = {}): EngineConfig => ({
  piece,
  mode: "wait",
  hands: "both",
  tempoPct: 100,
  metronome: false,
  loop: null,
  repeat: false,
  latencyMs: 0,
  metronomeVol: 0,
  midiOutId: "",
  demoToPiano: false,
  ...patch,
});

/** Chơi đúng mọi nốt trong phạm vi hiện tại của engine (wait mode). */
function playThrough(engine: PracticeEngine) {
  engine.start();
  for (const n of [...engine.notes]) {
    engine.handleInput({ type: "on", midi: n.midi, velocity: 90, t: performance.now(), source: "screen" });
  }
}

describe("lượt tập một phần", () => {
  const finish = (patch: Partial<EngineConfig>) => {
    let result: FinishResult | undefined;
    const engine = new PracticeEngine(config(patch), { onFinish: (r) => (result = r) });
    playThrough(engine);
    return result!;
  };

  it("một tay hoặc một đoạn là một phần, trọn bài thì không", () => {
    expect(finish({}).partial).toBe(false);
    expect(finish({ loop: { from: 0, to: 1 } }).partial).toBe(false);
    expect(finish({ hands: "right" }).partial).toBe(true);
    expect(finish({ loop: { from: 0, to: 0 } }).partial).toBe(true);
  });

  it("không đổi kỷ lục nhưng vẫn vào lịch sử", () => {
    useProgress.getState().reset();
    const attempt = { pieceId: "p", title: "P", at: Date.now(), mode: "wait" as const, tempoPct: 100, tags: [], seconds: 5 };
    useProgress.getState().addAttempt({ ...attempt, score: 100, partial: true });
    expect(useProgress.getState().pieces.p).toBeUndefined();
    useProgress.getState().addAttempt({ ...attempt, score: 60 });
    useProgress.getState().addAttempt({ ...attempt, score: 100, partial: true });
    expect(useProgress.getState().pieces.p).toMatchObject({ best: 60, plays: 1 });
    expect(useProgress.getState().history).toHaveLength(3);
  });
});

describe("huỷ lượt lặp đang chờ", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  const finished = () => {
    const engine = new PracticeEngine(config({ repeat: true }));
    playThrough(engine);
    expect(engine.status).toBe("finished");
    return engine;
  };

  it("vẫn tự lặp khi không bị can thiệp", () => {
    const engine = finished();
    vi.advanceTimersByTime(500);
    expect(engine.status).toBe("running");
  });

  it("rời trang (stop) thì không chạy lại", () => {
    const engine = finished();
    engine.stop(false);
    vi.advanceTimersByTime(500);
    expect(engine.status).toBe("idle");
  });

  it("đổi cấu hình thì không chạy lại", () => {
    const engine = finished();
    engine.configure(config({ repeat: false }));
    vi.advanceTimersByTime(500);
    expect(engine.status).toBe("finished");
  });
});
