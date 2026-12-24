import { beforeEach, describe, expect, it, vi } from "vitest";
import * as synth from "../src/lib/audio/synth";
import { HIDDEN_LOOKAHEAD_MS, PracticeEngine } from "../src/lib/engine/practice-engine";
import { buildPiece } from "../src/lib/music/dsl";

const cancel = vi.fn();
vi.mock("../src/lib/audio/synth", () => ({
  audioStalled: vi.fn(() => false),
  unlockAudio: vi.fn(),
  click: vi.fn(),
  playNote: vi.fn(() => ({ stop: vi.fn(), cancel })),
}));

const piece = buildPiece({ id: "p", title: "P", level: 1, bpm: 60, rh: "C4:q D4:q E4:q F4:q | G4:q A4:q B4:q C5:q", lh: "r:w | r:w" });

const demo = () =>
  new PracticeEngine({
    piece,
    mode: "watch",
    hands: "both",
    tempoPct: 100,
    metronome: false,
    loop: null,
    repeat: false,
    latencyMs: 0,
    metronomeVol: 0,
    midiOutId: "",
    demoToPiano: false,
  });

const played = () => vi.mocked(synth.playNote).mock.calls.map((c) => c[0]);

describe("xem mẫu chạy nền", () => {
  beforeEach(() => void vi.clearAllMocks());

  it("bị treo rồi chạy lại thì bỏ nốt đã lỡ, không phát dồn", () => {
    const engine = demo();
    engine.start();
    const t = performance.now();
    engine.tick(t);
    engine.tick(t + 5000);
    expect(played()).toEqual([60, 69]); // C4, rồi chỉ A4 đúng nhịp ở giây thứ 5
  });

  it("tab ẩn hẹn trước xa hơn, dừng thì huỷ tiếng đã hẹn", () => {
    const engine = demo();
    engine.start();
    engine.tick(performance.now(), HIDDEN_LOOKAHEAD_MS);
    expect(played()).toEqual([60, 62]);
    engine.stop();
    expect(cancel).toHaveBeenCalledTimes(2);
  });

  it("âm thanh đang bị treo thì không hẹn thêm", () => {
    vi.mocked(synth.audioStalled).mockReturnValue(true);
    const engine = demo();
    engine.start();
    engine.tick(performance.now() + 2000);
    expect(synth.playNote).not.toHaveBeenCalled();
    expect(synth.unlockAudio).toHaveBeenCalled();
  });
});
