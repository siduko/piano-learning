import {
  Accidental,
  Beam,
  Dot,
  Formatter,
  Renderer,
  Stave,
  StaveConnector,
  StaveNote,
  StaveTie,
  Voice,
} from "vexflow";
import { pieceMeasureLen } from "../music/piece-utils";
import { keyName, vexKey } from "../music/theory";
import type { Piece } from "../music/types";
import { prepareMeasure, totalMeasures, type Chunk } from "./prepare";

export interface MeasureLayout {
  index: number;
  system: number;
  x0: number;
  x1: number;
  startBeat: number;
  endBeat: number;
  /** vị trí x của từng thời điểm bắt đầu nốt (đã sắp xếp) */
  onsets: { beat: number; x: number }[];
}

export interface SheetLayout {
  width: number;
  height: number;
  systems: { top: number; bottom: number }[];
  measures: MeasureLayout[];
}

const TREBLE_Y = 28;
const BASS_Y = 118;
const LEFT = 8;
type Layout = "grand" | "treble" | "bass";

function estimate(treble: Chunk[], bass: Chunk[]) {
  const n = Math.max(treble.length, bass.length);
  const chords = Math.max(...treble.concat(bass).map((c) => c.midis.length), 1);
  return Math.max(120, 54 + n * 30 + (chords > 1 ? 10 : 0));
}

export function renderSheet(host: HTMLElement, piece: Piece, width: number): SheetLayout {
  host.innerHTML = "";
  const mlen = pieceMeasureLen(piece);
  const count = totalMeasures(piece);
  const hasR = piece.notes.some((n) => n.hand === "right");
  const hasL = piece.notes.some((n) => n.hand === "left");
  const lay: Layout = hasR && hasL ? "grand" : hasL ? "bass" : "treble";
  const SYSTEM_H = lay === "grand" ? 200 : 120;
  const bassY = lay === "grand" ? BASS_Y : TREBLE_Y;
  const key = keyName(piece.fifths, piece.minor);
  const fifths = piece.fifths;
  const [tsn, tsd] = piece.timeSig;

  const prepared = Array.from({ length: count }, (_, i) => ({
    t: prepareMeasure(piece, i, "right"),
    b: prepareMeasure(piece, i, "left"),
  }));
  const base = prepared.map((m) => estimate(m.t, m.b));

  // Chia ô nhịp thành các dòng (system)
  const usable = Math.max(320, width - LEFT * 2);
  const head = (first: boolean) => 46 + Math.abs(fifths) * 11 + (first ? 28 : 0);
  const rows: number[][] = [];
  let row: number[] = [];
  let acc = 0;
  for (let i = 0; i < count; i++) {
    const extra = row.length === 0 ? head(rows.length === 0) : 0;
    if (row.length > 0 && acc + base[i] + extra > usable) {
      rows.push(row);
      row = [];
      acc = 0;
    }
    row.push(i);
    acc += base[i] + (row.length === 1 ? head(rows.length === 0) : 0);
  }
  if (row.length) rows.push(row);

  const height = rows.length * SYSTEM_H + 20;
  const renderer = new Renderer(host as HTMLDivElement, Renderer.Backends.SVG);
  renderer.resize(width, height);
  const ctx = renderer.getContext();
  ctx.setFont("Arial", 10);

  const layout: SheetLayout = { width, height, systems: [], measures: [] };

  rows.forEach((idxs, si) => {
    const y0 = si * SYSTEM_H;
    layout.systems.push({ top: y0 + TREBLE_Y - 8, bottom: y0 + (lay === "grand" ? BASS_Y : TREBLE_Y) + 62 });
    const headW = head(si === 0);
    const free = usable - headW;
    const sum = idxs.reduce((a, i) => a + base[i], 0);
    const isLast = si === rows.length - 1;
    const stretch = isLast ? Math.min(1.25, free / sum) : free / sum;
    let x = LEFT;

    idxs.forEach((mi, k) => {
      const first = k === 0;
      const w = base[mi] * stretch + (first ? headW : 0);
      const ts = prepared[mi].t;
      const bs = prepared[mi].b;

      const st = new Stave(x, y0 + TREBLE_Y, w);
      const sb = new Stave(x, y0 + bassY, w);
      const main = lay === "bass" ? sb : st;
      if (first) {
        if (lay !== "bass") st.addClef("treble").addKeySignature(key);
        if (lay !== "treble") sb.addClef("bass").addKeySignature(key);
        if (si === 0) {
          if (lay !== "bass") st.addTimeSignature(`${tsn}/${tsd}`);
          if (lay !== "treble") sb.addTimeSignature(`${tsn}/${tsd}`);
        }
      }
      if (mi === count - 1) {
        st.setEndBarType(3);
        sb.setEndBarType(3);
      }
      if (lay !== "bass") st.setContext(ctx).draw();
      if (lay !== "treble") sb.setContext(ctx).draw();
      if (lay === "grand") {
        if (first) {
          new StaveConnector(st, sb).setType("brace").setContext(ctx).draw();
          new StaveConnector(st, sb).setType("singleLeft").setContext(ctx).draw();
        }
        new StaveConnector(st, sb).setType(mi === count - 1 ? "boldDoubleRight" : "singleRight").setContext(ctx).draw();
      }

      const build = (chunks: Chunk[], clef: "treble" | "bass") => {
        const notes: StaveNote[] = [];
        const ties: [StaveNote, StaveNote, number[]][] = [];
        let prev: StaveNote | null = null;
        for (const c of chunks) {
          const keys = c.rest ? [clef === "treble" ? "b/4" : "d/3"] : c.midis.map((m) => vexKey(m, fifths));
          const n = new StaveNote({ keys, duration: c.vex, dots: c.dots, type: c.rest ? "r" : "n", clef, autoStem: true });
          if (c.dots) Dot.buildAndAttach([n], { all: true });
          if (c.tied && prev) ties.push([prev, n, keys.map((_, i) => i)]);
          notes.push(n);
          prev = c.rest ? null : n;
        }
        return { notes, ties };
      };
      const T = lay !== "bass" ? build(ts, "treble") : { notes: [] as StaveNote[], ties: [] as [StaveNote, StaveNote, number[]][] };
      const B = lay !== "treble" ? build(bs, "bass") : { notes: [] as StaveNote[], ties: [] as [StaveNote, StaveNote, number[]][] };
      const mk = (notes: StaveNote[]) =>
        new Voice({ numBeats: tsn, beatValue: tsd }).setMode(Voice.Mode.SOFT).addTickables(notes);
      const voices: { v: Voice; stave: Stave }[] = [];
      if (lay !== "bass") voices.push({ v: mk(T.notes), stave: st });
      if (lay !== "treble") voices.push({ v: mk(B.notes), stave: sb });
      try {
        Accidental.applyAccidentals(voices.map((x) => x.v), key);
      } catch {
        /* bỏ qua lỗi dấu hoá hiếm gặp */
      }

      const noteW = Math.max(40, main.getNoteEndX() - main.getNoteStartX() - 14);
      const fm = new Formatter();
      voices.forEach((x) => fm.joinVoices([x.v]));
      fm.format(voices.map((x) => x.v), noteW);

      const beams = [...Beam.generateBeams(T.notes), ...Beam.generateBeams(B.notes)];
      voices.forEach((x) => x.v.draw(ctx, x.stave));
      beams.forEach((b) => b.setContext(ctx).draw());
      for (const [a, b, idx] of [...T.ties, ...B.ties]) {
        new StaveTie({ firstNote: a, lastNote: b, firstIndexes: idx, lastIndexes: idx }).setContext(ctx).draw();
      }

      const onsets = new Map<number, number>();
      const collect = (chunks: Chunk[], notes: StaveNote[]) =>
        chunks.forEach((c, i) => {
          const nx = notes[i].getAbsoluteX();
          if (!onsets.has(c.beat)) onsets.set(c.beat, nx);
        });
      if (T.notes.length) collect(ts, T.notes);
      if (B.notes.length) collect(bs, B.notes);

      layout.measures.push({
        index: mi,
        system: si,
        x0: x,
        x1: x + w,
        startBeat: mi * mlen,
        endBeat: (mi + 1) * mlen,
        onsets: [...onsets.entries()].sort((a, b) => a[0] - b[0]).map(([beat, px]) => ({ beat, x: px })),
      });
      x += w;
    });
  });

  const svg = host.querySelector("svg");
  if (svg) {
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.style.width = "100%";
    svg.style.height = "auto";
    svg.style.display = "block";
  }
  return layout;
}

/** Toạ độ x (px) của vị trí phách trong bố cục; nội suy giữa các nốt. */
export function cursorPosition(layout: SheetLayout, beat: number, mlen: number) {
  if (layout.measures.length === 0) return null;
  let mi = Math.floor(beat / mlen + 1e-9);
  mi = Math.max(0, Math.min(layout.measures.length - 1, mi));
  const m = layout.measures[mi];
  const pts = [...m.onsets, { beat: m.endBeat, x: m.x1 - 6 }];
  const b = Math.max(m.startBeat, Math.min(m.endBeat, beat));
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const c = pts[i + 1];
    if (b >= a.beat && b <= c.beat) {
      const f = c.beat === a.beat ? 0 : (b - a.beat) / (c.beat - a.beat);
      return { x: a.x + (c.x - a.x) * f - 4, system: layout.systems[m.system], measure: mi };
    }
  }
  return { x: pts[0].x - 4, system: layout.systems[m.system], measure: mi };
}
