import type { Hand, Note } from "../music/types";

export type Grade = "perfect" | "good" | "ok" | "miss";

export interface ExpectedNote {
  id: number;
  midi: number;
  /** giây tính từ lúc bắt đầu (đã tính tempo) */
  time: number;
  beat: number;
  measure: number;
  hand: Hand;
}

export interface Windows {
  perfect: number;
  good: number;
  ok: number;
}

export const DEFAULT_WINDOWS: Windows = { perfect: 0.07, good: 0.14, ok: 0.25 };

export interface HitResult {
  kind: "hit";
  note: ExpectedNote;
  grade: Exclude<Grade, "miss">;
  /** giây; dương = trễ, âm = sớm */
  delta: number;
}
export interface ExtraResult {
  kind: "extra";
  midi: number;
  time: number;
  /** nốt kỳ vọng gần nhất (nếu có) => khả năng nhầm phím */
  near?: ExpectedNote;
}
export type NoteOnResult = HitResult | ExtraResult;

export interface MeasureStat {
  measure: number;
  total: number;
  hit: number;
  score: number;
}

export interface Report {
  total: number;
  perfect: number;
  good: number;
  ok: number;
  miss: number;
  extras: number;
  wrongPitch: number;
  /** 0-100 */
  score: number;
  stars: 0 | 1 | 2 | 3;
  /** ms, dương = trễ */
  meanDeltaMs: number;
  /** độ lệch chuẩn của delta (ms) = độ đều nhịp */
  stdDeltaMs: number;
  perMeasure: MeasureStat[];
  perHand: Record<Hand, { total: number; hit: number; score: number }>;
  missedPitches: { midi: number; count: number }[];
}

const POINTS: Record<Grade, number> = { perfect: 1, good: 0.8, ok: 0.55, miss: 0 };

export function expectedFromNotes(
  notes: Note[],
  secondsPerBeat: number,
  measureOf: (beat: number) => number,
  fromBeat = 0,
): ExpectedNote[] {
  return notes
    .map((n, i) => ({
      id: i,
      midi: n.midi,
      time: (n.start - fromBeat) * secondsPerBeat,
      beat: n.start,
      measure: measureOf(n.start),
      hand: n.hand,
    }))
    .sort((a, b) => a.time - b.time || a.midi - b.midi)
    .map((e, i) => ({ ...e, id: i }));
}

/** Chấm điểm theo thời gian thực: gọi noteOn() khi người chơi nhấn phím. */
export class Judge {
  readonly expected: ExpectedNote[];
  readonly windows: Windows;
  readonly results = new Map<number, { grade: Grade; delta: number }>();
  private extraList: ExtraResult[] = [];

  constructor(expected: ExpectedNote[], windows: Windows = DEFAULT_WINDOWS) {
    this.expected = expected;
    this.windows = windows;
  }

  noteOn(midi: number, time: number): NoteOnResult {
    let best: ExpectedNote | undefined;
    let bestAbs = Infinity;
    for (const e of this.expected) {
      if (e.time - this.windows.ok > time) break; // đã sắp xếp theo thời gian
      if (e.midi !== midi || this.results.has(e.id)) continue;
      const d = Math.abs(e.time - time);
      if (d <= this.windows.ok && d < bestAbs) {
        best = e;
        bestAbs = d;
      }
    }
    if (best) {
      const delta = time - best.time;
      const a = Math.abs(delta);
      const grade = a <= this.windows.perfect ? "perfect" : a <= this.windows.good ? "good" : "ok";
      this.results.set(best.id, { grade, delta });
      return { kind: "hit", note: best, grade, delta };
    }
    // nhấn thừa: tìm nốt chưa chơi gần nhất (nhầm phím?)
    let near: ExpectedNote | undefined;
    let nearT = Infinity;
    for (const e of this.expected) {
      if (this.results.has(e.id)) continue;
      const dt = Math.abs(e.time - time);
      if (dt <= this.windows.ok && Math.abs(e.midi - midi) <= 3 && dt < nearT) {
        near = e;
        nearT = dt;
      }
    }
    const extra: ExtraResult = { kind: "extra", midi, time, near };
    this.extraList.push(extra);
    return extra;
  }

  /** Đánh dấu miss cho nốt đã quá hạn. Trả về các nốt mới bị miss. */
  sweep(now: number): ExpectedNote[] {
    const out: ExpectedNote[] = [];
    for (const e of this.expected) {
      if (e.time + this.windows.ok >= now) break;
      if (!this.results.has(e.id)) {
        this.results.set(e.id, { grade: "miss", delta: 0 });
        out.push(e);
      }
    }
    return out;
  }

  finish(): Report {
    this.sweep(Infinity);
    return buildReport(this.expected, this.results, this.extraList);
  }
}

export function buildReport(
  expected: ExpectedNote[],
  results: Map<number, { grade: Grade; delta: number }>,
  extras: ExtraResult[],
): Report {
  const total = expected.length;
  const count = { perfect: 0, good: 0, ok: 0, miss: 0 };
  const deltas: number[] = [];
  const measures = new Map<number, MeasureStat>();
  const hands: Report["perHand"] = {
    right: { total: 0, hit: 0, score: 0 },
    left: { total: 0, hit: 0, score: 0 },
  };
  const missedMap = new Map<number, number>();
  let points = 0;

  for (const e of expected) {
    const r = results.get(e.id) ?? { grade: "miss" as Grade, delta: 0 };
    count[r.grade]++;
    const pts = POINTS[r.grade];
    points += pts;
    if (r.grade !== "miss") deltas.push(r.delta * 1000);
    else missedMap.set(e.midi, (missedMap.get(e.midi) ?? 0) + 1);

    const m = measures.get(e.measure) ?? { measure: e.measure, total: 0, hit: 0, score: 0 };
    m.total++;
    m.score += pts;
    if (r.grade !== "miss") m.hit++;
    measures.set(e.measure, m);

    const h = hands[e.hand];
    h.total++;
    h.score += pts;
    if (r.grade !== "miss") h.hit++;
  }

  const wrongPitch = extras.filter((x) => x.near).length;
  const penalty = Math.min(extras.length * 0.3, total * 0.4);
  const raw = total === 0 ? 0 : Math.max(0, (points - penalty) / total) * 100;
  const score = Math.round(raw);
  const stars = (score >= 90 ? 3 : score >= 75 ? 2 : score >= 50 ? 1 : 0) as Report["stars"];

  const mean = deltas.length ? deltas.reduce((a, b) => a + b, 0) / deltas.length : 0;
  const variance = deltas.length ? deltas.reduce((a, b) => a + (b - mean) ** 2, 0) / deltas.length : 0;

  const finalize = (s: { total: number; hit: number; score: number }) => ({
    total: s.total,
    hit: s.hit,
    score: s.total ? Math.round((s.score / s.total) * 100) : 0,
  });

  return {
    total,
    ...count,
    extras: extras.length,
    wrongPitch,
    score,
    stars,
    meanDeltaMs: Math.round(mean),
    stdDeltaMs: Math.round(Math.sqrt(variance)),
    perMeasure: [...measures.values()]
      .sort((a, b) => a.measure - b.measure)
      .map((m) => ({ ...m, score: m.total ? Math.round((m.score / m.total) * 100) : 0 })),
    perHand: { right: finalize(hands.right), left: finalize(hands.left) },
    missedPitches: [...missedMap.entries()]
      .map(([midi, c]) => ({ midi, count: c }))
      .sort((a, b) => b.count - a.count),
  };
}
