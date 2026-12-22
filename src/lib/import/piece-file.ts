import type { Level, Piece, PieceFile } from "../music/types";

export function toPieceFile(p: Piece): PieceFile {
  return {
    version: 1,
    title: p.title,
    composer: p.composer,
    description: p.description,
    level: p.level,
    bpm: p.bpm,
    timeSig: p.timeSig,
    fifths: p.fifths,
    minor: p.minor,
    tags: p.tags,
    notes: p.notes.map((n) => [n.midi, round(n.start), round(n.dur), n.hand === "right" ? "r" : "l"]),
  };
}

const round = (x: number) => Math.round(x * 1000) / 1000;

export function fromPieceFile(f: PieceFile): Omit<Piece, "id" | "source"> {
  if (!f || f.version !== 1 || !Array.isArray(f.notes)) throw new Error("File JSON không đúng định dạng piece v1");
  return {
    title: String(f.title || "Không tên"),
    composer: f.composer,
    description: f.description,
    level: Math.min(6, Math.max(1, Number(f.level) || 1)) as Level,
    bpm: Math.min(300, Math.max(20, Number(f.bpm) || 100)),
    timeSig: f.timeSig ?? [4, 4],
    fifths: f.fifths ?? 0,
    minor: f.minor,
    tags: f.tags,
    notes: f.notes
      .filter((n) => Array.isArray(n) && n[0] >= 0 && n[0] <= 127)
      .map(([midi, start, dur, h]) => ({ midi, start, dur, hand: h === "l" ? ("left" as const) : ("right" as const) })),
  };
}
