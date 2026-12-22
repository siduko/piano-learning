import { describe, expect, it } from "vitest";
import { Judge, expectedFromNotes } from "../src/lib/scoring/judge";
import { coach } from "../src/lib/scoring/coach";
import { buildPiece } from "../src/lib/music/dsl";

const piece = buildPiece({ id: "t", title: "t", level: 1, bpm: 60, rh: "C4:q D4:q E4:q F4:q | G4:w" });

function judge() {
  const exp = expectedFromNotes(piece.notes, 1, (b) => Math.floor(b / 4));
  return new Judge(exp);
}

describe("Judge", () => {
  it("grades by timing window", () => {
    const j = judge();
    expect(j.noteOn(60, 0.02)).toMatchObject({ kind: "hit", grade: "perfect" });
    expect(j.noteOn(62, 1.1)).toMatchObject({ kind: "hit", grade: "good" });
    expect(j.noteOn(64, 2.2)).toMatchObject({ kind: "hit", grade: "ok" });
  });
  it("rejects too-early / wrong notes as extras", () => {
    const j = judge();
    expect(j.noteOn(60, 0.9).kind).toBe("extra");
    const r = j.noteOn(61, 0.0);
    expect(r.kind).toBe("extra");
    expect(r.kind === "extra" && r.near?.midi).toBe(60);
  });
  it("a perfect run scores 100 with 3 stars", () => {
    const j = judge();
    [60, 62, 64, 65, 67].forEach((m, i) => j.noteOn(m, [0, 1, 2, 3, 4][i]));
    const r = j.finish();
    expect(r.score).toBe(100);
    expect(r.stars).toBe(3);
    expect(r.perMeasure).toHaveLength(2);
  });
  it("misses and extras reduce score and are reported", () => {
    const j = judge();
    j.noteOn(60, 0);
    j.noteOn(62, 1);
    j.noteOn(70, 2);
    const r = j.finish();
    expect(r.miss).toBe(3);
    expect(r.extras).toBe(1);
    expect(r.score).toBeLessThan(50);
    expect(r.missedPitches[0].count).toBe(1);
  });
  it("measures systematic lateness", () => {
    const j = judge();
    [60, 62, 64, 65, 67].forEach((m, i) => j.noteOn(m, i + 0.1));
    const r = j.finish();
    expect(r.meanDeltaMs).toBe(100);
    expect(r.stdDeltaMs).toBe(0);
    const s = coach(r, { piece, tempoPct: 100, latencyMs: 0, mode: "play" });
    expect(s.some((x) => x.id === "bias")).toBe(true);
  });
});
