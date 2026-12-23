import type { Hand, Note } from "../music/types";

/** Bản nháp: nốt và vị trí con trỏ (beat), con trỏ có thể vượt nốt cuối vì dấu lặng. */
export interface Draft {
  notes: Note[];
  end: number;
}

export type HandChoice = "auto" | Hand;

const handOf = (midi: number, hand: HandChoice): Hand => (hand === "auto" ? (midi < 60 ? "left" : "right") : hand);
const byStart = (a: Note, b: Note) => a.start - b.start || a.midi - b.midi;

/** Thêm một bước gõ: nhiều phím = hợp âm, không phím = dấu lặng. */
export function addStep(d: Draft, midis: number[], dur: number, hand: HandChoice): Draft {
  const added = [...new Set(midis)].map((midi) => ({ midi, start: d.end, dur, hand: handOf(midi, hand) }));
  return { notes: [...d.notes, ...added].sort(byStart), end: d.end + dur };
}

const lastSound = (notes: Note[]) => notes.reduce((m, n) => Math.max(m, n.start + n.dur), 0);

/** Xoá dấu lặng ở đuôi nếu có, nếu không thì xoá (hợp âm) cuối cùng. */
export function removeLast(d: Draft): Draft {
  const sound = lastSound(d.notes);
  if (d.end > sound + 1e-6) return { notes: d.notes, end: sound };
  if (!d.notes.length) return d;
  const start = Math.max(...d.notes.map((n) => n.start));
  const notes = d.notes.filter((n) => n.start < start - 1e-6);
  return { notes, end: start };
}

export interface TakeEvent {
  type: "on" | "off";
  midi: number;
  t: number;
}

interface TakeOptions {
  bpm: number;
  /** cỡ ô lưới theo beat: 0.5 = móc đơn, 0.25 = móc kép */
  grid: number;
  /** performance.now() của phách đầu sau khi đếm vào */
  startMs: number;
  stopMs: number;
  hand: HandChoice;
}

/** Chuyển bản ghi theo mili giây thành nốt đúng lưới. */
export function quantizeTake(events: TakeEvent[], o: TakeOptions): Note[] {
  const beat = (t: number) => ((t - o.startMs) * o.bpm) / 60000;
  const snap = (x: number) => Math.round(x / o.grid) * o.grid;
  const open = new Map<number, number>();
  const out = new Map<string, Note>();
  const close = (midi: number, t: number) => {
    const on = open.get(midi);
    if (on === undefined) return;
    open.delete(midi);
    const start = snap(beat(on)) + 0; // +0: đổi -0 thành 0
    if (start < 0) return; // đàn thử trong lúc đếm vào
    const dur = Math.max(o.grid, snap(beat(t) - beat(on)));
    out.set(`${midi}@${start}`, { midi, start, dur, hand: handOf(midi, o.hand) });
  };
  for (const e of events) {
    if (e.type === "on") {
      close(e.midi, e.t);
      open.set(e.midi, e.t);
    } else close(e.midi, e.t);
  }
  for (const midi of [...open.keys()]) close(midi, o.stopMs);
  return [...out.values()].sort(byStart);
}
