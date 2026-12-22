import { describe, expect, it } from "vitest";
import { buildPiece, pitch, seq } from "../src/lib/music/dsl";
import { BUILTIN_PIECES } from "../src/lib/music/pieces";
import { measureCount, pieceMeasureLen, pieceEndBeat } from "../src/lib/music/piece-utils";
import { decompose, prepareMeasure } from "../src/lib/notation/prepare";
import { generateSightReading } from "../src/lib/music/generator";
import { noteName, parseNote, keyName } from "../src/lib/music/theory";

describe("theory", () => {
  it("parses and names notes", () => {
    expect(pitch("C4")).toBe(60);
    expect(pitch("A4")).toBe(69);
    expect(parseNote("Bb3")).toBe(58);
    expect(noteName(61, 0)).toBe("C#4");
    expect(noteName(61, -2)).toBe("Db4");
    expect(keyName(1)).toBe("G");
    expect(keyName(0, true)).toBe("Am");
  });
});

describe("dsl", () => {
  it("parses durations, chords, rests, fingers", () => {
    const { notes, end } = seq("C4:q/1 E4+G4:h r:q. D4:e", "right");
    expect(notes).toHaveLength(4);
    expect(notes[0]).toMatchObject({ midi: 60, start: 0, dur: 1, finger: 1 });
    expect(notes[1].start).toBe(1);
    expect(notes[3].start).toBe(4.5);
    expect(end).toBe(5);
  });
  it("pickup pads the first measure", () => {
    const p = buildPiece({ id: "x", title: "x", level: 1, bpm: 60, pickup: 1, rh: "C4:q | D4:w" });
    expect(p.notes[0].start).toBe(3);
  });
});

describe("builtin pieces", () => {
  it.each(BUILTIN_PIECES.map((p) => [p.id, p] as const))("%s has whole measures per hand", (_id, p) => {
    const mlen = pieceMeasureLen(p);
    for (const hand of ["right", "left"] as const) {
      const ns = p.notes.filter((n) => n.hand === hand);
      if (!ns.length) continue;
      // tay nào có nốt thì kết thúc ở ranh giới ô nhịp (cho phép nốt ngắn hơn + lặng cuối)
      const end = Math.max(...ns.map((n) => n.start + n.dur));
      expect(end).toBeLessThanOrEqual(measureCount(p) * mlen + 1e-6);
    }
    expect(p.notes.length).toBeGreaterThan(0);
  });
  it("hands end together (no ragged hand lengths) in exercises", () => {
    for (const p of BUILTIN_PIECES) {
      const r = p.notes.filter((n) => n.hand === "right");
      const l = p.notes.filter((n) => n.hand === "left");
      if (r.length && l.length) {
        const re = Math.max(...r.map((n) => n.start + n.dur));
        const le = Math.max(...l.map((n) => n.start + n.dur));
        expect(Math.abs(re - le), p.id).toBeLessThan(pieceMeasureLen(p) + 1e-6);
      }
    }
  });
  it("ids are unique", () => {
    expect(new Set(BUILTIN_PIECES.map((p) => p.id)).size).toBe(BUILTIN_PIECES.length);
  });
});

describe("notation prepare", () => {
  it("decomposes durations", () => {
    expect(decompose(2.5).map((d) => d.beats)).toEqual([2, 0.5]);
    expect(decompose(4).map((d) => d.vex)).toEqual(["w"]);
    expect(decompose(1.75).map((d) => d.beats)).toEqual([1.5, 0.25]);
  });
  it("fills every measure completely", () => {
    for (const p of BUILTIN_PIECES) {
      const mlen = pieceMeasureLen(p);
      for (let m = 0; m < measureCount(p); m++) {
        for (const h of ["right", "left"] as const) {
          const chunks = prepareMeasure(p, m, h);
          const sum = chunks.reduce((a, c) => a + c.len, 0);
          expect(sum, `${p.id} m${m} ${h}`).toBeCloseTo(mlen, 5);
        }
      }
    }
  });
});

describe("generator", () => {
  it("is deterministic and bar-aligned", () => {
    const a = generateSightReading({ level: 3, seed: 42, hands: "both", fifths: 1, bars: 4 });
    const b = generateSightReading({ level: 3, seed: 42, hands: "both", fifths: 1, bars: 4 });
    expect(a.notes).toEqual(b.notes);
    expect(pieceEndBeat(a)).toBeLessThanOrEqual(16 + 1e-6);
    expect(a.notes.length).toBeGreaterThan(4);
  });
});
