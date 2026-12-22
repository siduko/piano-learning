import { Midi } from "@tonejs/midi";
import { fifthsFromKey } from "../music/theory";
import { quantize } from "../music/piece-utils";
import { levelFor } from "./musicxml";
import type { Hand, Note, Piece } from "../music/types";

export function parseMidi(data: ArrayBuffer | Uint8Array, fallbackTitle = "Bản nhạc MIDI"): Omit<Piece, "id" | "source"> {
  const midi = new Midi(data as ArrayBuffer);
  const ppq = midi.header.ppq || 480;
  const tracks = midi.tracks.filter((t) => t.notes.length > 0 && t.channel !== 9 && !t.instrument.percussion);
  if (tracks.length === 0) throw new Error("File MIDI không có nốt nào");

  const bpm = Math.round(midi.header.tempos[0]?.bpm ?? 100);
  const ts = midi.header.timeSignatures[0]?.timeSignature ?? [4, 4];
  const key = midi.header.keySignatures[0];
  const fifths = key ? fifthsFromKey(key.key, key.scale === "minor") : 0;

  const raw: { n: Note; track: number }[] = [];
  tracks.forEach((t, ti) => {
    for (const n of t.notes) {
      raw.push({
        track: ti,
        n: {
          midi: n.midi,
          start: quantize(n.ticks / ppq),
          dur: Math.max(0.25, quantize(n.durationTicks / ppq)),
          hand: "right",
        },
      });
    }
  });

  // Chia tay: 2 track → track thấp là tay trái; còn lại chia theo Đô giữa.
  let trackHand: Map<number, Hand> | null = null;
  if (tracks.length === 2) {
    const avg = tracks.map((t) => t.notes.reduce((a, n) => a + n.midi, 0) / t.notes.length);
    const lowIdx = avg[0] < avg[1] ? 0 : 1;
    trackHand = new Map([
      [lowIdx, "left"],
      [1 - lowIdx, "right"],
    ]);
  }
  for (const r of raw) r.n.hand = trackHand ? trackHand.get(r.track)! : r.n.midi < 60 ? "left" : "right";

  // Gộp nốt trùng cao độ cùng thời điểm
  const seen = new Set<string>();
  const notes: Note[] = [];
  for (const { n } of raw.sort((a, b) => a.n.start - b.n.start || a.n.midi - b.n.midi)) {
    const k = `${n.midi}@${n.start}`;
    if (seen.has(k)) continue;
    seen.add(k);
    notes.push(n);
  }

  return {
    title: midi.name?.trim() || fallbackTitle,
    level: levelFor(notes),
    bpm,
    timeSig: [ts[0], ts[1]],
    fifths,
    notes,
    minor: key?.scale === "minor",
  };
}
