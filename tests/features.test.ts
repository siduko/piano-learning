import { describe, expect, it } from "vitest";
import { achievements, lessonStates } from "../src/lib/achievements";
import { LESSONS } from "../src/lib/curriculum";
import { PracticeEngine, type FinishResult } from "../src/lib/engine/practice-engine";
import { checkNote, extend, newSequence, EAR_POOLS } from "../src/lib/games/ear";
import { newShooter, shoot, tickShooter } from "../src/lib/games/shooter";
import { betterGhost, hitsUntil, mergeHeat, weakestMeasure } from "../src/lib/insights";
import { chordName } from "../src/lib/music/chords";
import { buildPiece } from "../src/lib/music/dsl";
import { comboStep, NO_COMBO } from "../src/lib/scoring/combo";

describe("combo", () => {
  it("tăng khi đúng, về 0 khi trượt, giữ kỷ lục", () => {
    const hit = { kind: "hit", midi: 60, grade: "good", delta: -0.1, hand: "right" } as const;
    const c = comboStep(comboStep(NO_COMBO, hit), hit);
    expect(c).toMatchObject({ combo: 2, label: "Tốt · sớm" });
    expect(comboStep(c, { kind: "miss", midi: 60 })).toMatchObject({ combo: 0, best: 2, label: "Trượt" });
  });
});

describe("bản đồ nhiệt và bóng ma", () => {
  it("lấy trung bình với lượt trước và tìm ô yếu nhất", () => {
    const h = mergeHeat({ 0: 100, 1: 40 }, [{ measure: 1, score: 80 }, { measure: 2, score: 50 }]);
    expect(h).toEqual({ 0: 100, 1: 60, 2: 50 });
    expect(weakestMeasure(h)).toBe(2);
    expect(weakestMeasure({ 0: 90 })).toBeNull();
  });
  it("chỉ thay bóng ma khi tốt hơn", () => {
    const g = { score: 80, tempoPct: 100, hits: [0, 1, 4], presses: [] };
    expect(betterGhost(g, { ...g, score: 70 })).toBe(false);
    expect(betterGhost(g, { ...g, score: 90 })).toBe(true);
    expect(hitsUntil(g.hits, 1)).toBe(2);
  });
});

describe("bắn nốt", () => {
  it("bắn nốt gần khoá nhất, nốt chạm khoá thì mất mạng", () => {
    let s = tickShooter(newShooter(), 0, [60]);
    s = tickShooter(s, 3, [60]);
    expect(s.flyers).toHaveLength(2);
    const r = shoot(s, 60);
    expect(r.hit?.x).toBeLessThan(1);
    expect(r.state.score).toBe(1);
    expect(shoot(r.state, 62).hit).toBeNull();
    expect(tickShooter(r.state, 60, [60]).lives).toBe(2);
  });
});

describe("luyện tai", () => {
  it("chuỗi không lặp nốt liền nhau và kiểm tra từng nốt", () => {
    let seq = newSequence(EAR_POOLS.easy, () => 0);
    seq = extend(seq, EAR_POOLS.easy, () => 0);
    expect(seq.every((m, i) => i === 0 || m !== seq[i - 1])).toBe(true);
    expect(checkNote(seq, 0, seq[0])).toBe("next");
    expect(checkNote(seq, 2, seq[2])).toBe("complete");
    expect(checkNote(seq, 0, 0)).toBe("wrong");
  });
});

describe("tên hợp âm", () => {
  it("nhận ra hợp âm và thể đảo", () => {
    expect(chordName([60, 64, 67])).toBe("Đô trưởng");
    expect(chordName([64, 67, 72])).toBe("Đô trưởng / Mi");
    expect(chordName([57, 60, 64])).toBe("La thứ");
    expect(chordName([60, 67])).toBeNull();
    expect(chordName([60, 61, 62])).toBeNull();
  });
});

describe("thành tích", () => {
  it("mở bài kế khi bài trước xong", () => {
    expect(lessonStates({}, []).slice(0, 3)).toEqual(["open", "locked", "locked"]);
    expect(lessonStates({}, [LESSONS[0].id]).slice(0, 3)).toEqual(["done", "open", "locked"]);
  });
  it("tính huy hiệu", () => {
    const list = achievements({ pieces: { a: { best: 100, stars: 3 } }, lessonsCompleted: 0, streak: 3, totalSeconds: 0, highScores: {} });
    expect(list.filter((a) => a.earned).map((a) => a.id)).toEqual(["first", "star", "perfect", "streak3"]);
  });
});

describe("engine trả dữ liệu từng nốt", () => {
  it("lượt play có hits và presses", () => {
    const piece = buildPiece({ id: "p", title: "P", level: 1, bpm: 60, rh: "C4:q" });
    let result: FinishResult | undefined;
    const engine = new PracticeEngine(
      { piece, mode: "play", hands: "both", tempoPct: 100, metronome: false, loop: null, repeat: false, latencyMs: 0, metronomeVol: 0, midiOutId: "", demoToPiano: false },
      { onFinish: (r) => (result = r) },
    );
    const t0 = performance.now();
    engine.start();
    const downbeat = t0 + 4000 + 70; // ngay sau một ô đếm vào ở ♩=60
    engine.tick(downbeat);
    engine.handleInput({ type: "on", midi: 60, velocity: 70, t: downbeat, source: "midi" });
    engine.tick(downbeat + 5000);
    expect(result!.hits).toMatchObject([{ beat: 0, deltaMs: expect.any(Number), velocity: 70, hand: "right", source: "midi" }]);
    expect(result!.presses![0][1]).toBe(60);
  });
});
