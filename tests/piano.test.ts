import { describe, expect, it } from "vitest";
import { Pedals } from "../src/lib/audio/pedals";
import { applyTouch, noteFreq, routeNote, type Routing } from "../src/lib/audio/sound";
import { followStart, windowRange, windowSize, WHITES } from "../src/lib/music/keyboard-layout";

describe("khoảng phím đang hiện", () => {
  const range = { lo: 48, hi: 84 }; // 22 phím trắng

  it("tự động: hiện trọn khi phím đủ rộng, thu lại khi màn hẹp", () => {
    expect(windowSize(range, "auto", 1000)).toBeNull();
    expect(windowSize(range, "auto", 360)).toBe(10);
    expect(windowSize(range, "auto", 200)).toBe(8);
    expect(windowSize(range, "fit", 200)).toBeNull();
    expect(windowSize(range, 2, 1000)).toBe(15);
  });

  it("lướt ít nhất để thấy nốt cần bấm", () => {
    const start = WHITES.indexOf(48);
    expect(followStart(start, 8, [52])).toBe(start);
    const up = windowRange(followStart(start, 8, [72]), 8);
    expect(up.lo).toBeLessThanOrEqual(72);
    expect(up.hi).toBeGreaterThanOrEqual(72);
    const down = windowRange(followStart(start, 8, [36]), 8);
    expect(down.lo).toBeLessThanOrEqual(36);
    expect(down.hi).toBeGreaterThanOrEqual(36);
  });

  it("không trượt ra ngoài 88 phím; nốt đen ở mép phải vẫn thấy đủ", () => {
    expect(windowRange(followStart(0, 8, [108]), 8).hi).toBe(108);
    expect(windowRange(followStart(0, 8, [21]), 8).lo).toBe(21);
    const r = windowRange(followStart(WHITES.indexOf(48), 8, [73]), 8);
    expect(r.hi).toBeGreaterThanOrEqual(74);
  });
});

describe("cao độ và độ nhạy", () => {
  const equal = { a4: 440, temperament: "equal" as const, temperamentRoot: 0 };

  it("chuẩn âm và âm luật giữ La4 đúng tần số", () => {
    expect(noteFreq(69, equal)).toBeCloseTo(440);
    expect(noteFreq(69, { ...equal, a4: 432 })).toBeCloseTo(432);
    const just = { ...equal, temperament: "just" as const };
    expect(noteFreq(69, just)).toBeCloseTo(440);
    // quãng 5 thuần Đô–Sol đúng tỉ lệ 3:2
    expect(noteFreq(67, just) / noteFreq(60, just)).toBeCloseTo(1.5, 3);
  });

  it("đường cong độ nhạy", () => {
    expect(applyTouch(64, "medium", 90)).toBe(64);
    expect(applyTouch(64, "soft", 90)).toBeGreaterThan(64);
    expect(applyTouch(64, "hard", 90)).toBeLessThan(64);
    expect(applyTouch(10, "fixed", 90)).toBe(90);
    expect(applyTouch(127, "hard", 90)).toBe(127);
  });
});

describe("chia và ghép phím", () => {
  const r: Routing = { voice: "a", layer: true, layerVoice: "b", layerBalance: 0.5, split: true, splitVoice: "c", splitPoint: 54, transpose: 2, octave: 1 };

  it("tay trái dùng tiếng riêng, tay phải ghép hai tiếng, đều chuyển giọng", () => {
    expect(routeNote(53, r)).toEqual([{ voice: "c", midi: 67, gain: 1 }]);
    expect(routeNote(60, r)).toEqual([
      { voice: "a", midi: 74, gain: 1 },
      { voice: "b", midi: 74, gain: 0.5 },
    ]);
  });
});

describe("pedal", () => {
  it("pedal vang giữ tiếng, nhả pedal thì tắt nốt không còn bấm", () => {
    const p = new Pedals();
    p.setDamper(true);
    p.noteOn(60);
    p.noteOn(64);
    expect(p.noteOff(60)).toBe(false);
    expect(p.setDamper(false)).toEqual([60]);
    expect(p.noteOff(64)).toBe(true);
  });

  it("sostenuto chỉ giữ phím đang bấm lúc đạp", () => {
    const p = new Pedals();
    p.noteOn(60);
    p.setSostenuto(true);
    p.noteOn(64);
    expect(p.noteOff(64)).toBe(true);
    expect(p.noteOff(60)).toBe(false);
    expect(p.setSostenuto(false)).toEqual([60]);
  });
});
