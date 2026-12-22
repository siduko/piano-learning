import { unzipSync, strFromU8 } from "fflate";
import { quantize } from "../music/piece-utils";
import type { Hand, Note, Piece } from "../music/types";

const STEP: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function text(el: Element | null | undefined, sel: string): string | null {
  const c = el?.querySelector(sel);
  return c?.textContent?.trim() ?? null;
}

/** Giải nén .mxl và trả về nội dung XML chính. */
export function xmlFromMxl(data: Uint8Array): string {
  const files = unzipSync(data);
  const container = files["META-INF/container.xml"];
  let path: string | undefined;
  if (container) {
    const doc = new DOMParser().parseFromString(strFromU8(container), "application/xml");
    path = doc.querySelector("rootfile")?.getAttribute("full-path") ?? undefined;
  }
  if (!path) path = Object.keys(files).find((f) => /\.(xml|musicxml)$/i.test(f) && !f.startsWith("META-INF"));
  if (!path || !files[path]) throw new Error("File .mxl không chứa MusicXML hợp lệ");
  return strFromU8(files[path]);
}

export function parseMusicXml(xml: string, fallbackTitle = "Bản nhạc MusicXML"): Omit<Piece, "id" | "source"> {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  if (doc.querySelector("parsererror")) throw new Error("MusicXML không hợp lệ");

  const title =
    text(doc.documentElement, "work > work-title") ?? text(doc.documentElement, "movement-title") ?? fallbackTitle;
  const composer =
    [...doc.querySelectorAll("identification > creator")].find((c) => c.getAttribute("type") === "composer")
      ?.textContent?.trim() ?? undefined;

  let fifths = 0;
  let minor = false;
  let timeSig: [number, number] = [4, 4];
  let bpm = 0;

  const parts = [...doc.querySelectorAll("score-partwise > part")];
  if (parts.length === 0) throw new Error("Chỉ hỗ trợ MusicXML dạng score-partwise");

  const all: { note: Note; part: number }[] = [];
  let firstMeasureLen = 0;
  let nominal = 4;

  parts.forEach((part, pi) => {
    let divisions = 1;
    let cursor = 0; // trong divisions, tuyệt đối
    let measureStart = 0;
    const open = new Map<string, Note>(); // tie đang mở: key = midi/staff/voice
    const measures = [...part.querySelectorAll(":scope > measure")];

    measures.forEach((m, mi) => {
      measureStart = cursor;
      let local = 0;
      let maxLocal = 0;
      let lastStart = 0;

      for (const el of [...m.children]) {
        const tag = el.tagName;
        if (tag === "attributes") {
          const d = text(el, "divisions");
          if (d) divisions = parseFloat(d);
          const f = text(el, "key > fifths");
          if (f !== null && pi === 0) {
            fifths = parseInt(f, 10);
            minor = text(el, "key > mode") === "minor";
          }
          const b = text(el, "time > beats");
          const bt = text(el, "time > beat-type");
          if (b && bt && pi === 0) {
            const bn = parseInt(b.split("+")[0], 10);
            timeSig = [bn, parseInt(bt, 10)];
            nominal = (timeSig[0] * 4) / timeSig[1];
          }
        } else if (tag === "direction" || tag === "sound") {
          const s = tag === "sound" ? el : el.querySelector("sound");
          const t = s?.getAttribute("tempo");
          if (t && !bpm) bpm = Math.round(parseFloat(t));
          const pm = el.querySelector("metronome per-minute");
          if (pm && !bpm) bpm = Math.round(parseFloat(pm.textContent ?? "0")) || 0;
        } else if (tag === "backup") {
          local -= parseFloat(text(el, "duration") ?? "0");
        } else if (tag === "forward") {
          local += parseFloat(text(el, "duration") ?? "0");
          maxLocal = Math.max(maxLocal, local);
        } else if (tag === "note") {
          if (el.querySelector("grace")) continue;
          const dur = parseFloat(text(el, "duration") ?? "0");
          const isChord = !!el.querySelector(":scope > chord");
          const start = isChord ? lastStart : local;
          if (!isChord) lastStart = start;
          if (!el.querySelector(":scope > rest")) {
            const step = text(el, "pitch > step");
            const oct = text(el, "pitch > octave");
            if (step && oct) {
              const alter = parseFloat(text(el, "pitch > alter") ?? "0");
              const midi = (parseInt(oct, 10) + 1) * 12 + STEP[step] + Math.round(alter);
              const staff = parseInt(text(el, ":scope > staff") ?? "1", 10);
              const voice = text(el, ":scope > voice") ?? "1";
              const tieTypes = [...el.querySelectorAll(":scope > tie")].map((t) => t.getAttribute("type"));
              const key = `${midi}/${staff}/${voice}`;
              const absStart = (measureStart + start) / divisions;
              const absDur = dur / divisions;
              const prev = open.get(key);
              if (tieTypes.includes("stop") && prev) {
                prev.dur += absDur;
                if (!tieTypes.includes("start")) open.delete(key);
              } else {
                const hand: Hand = parts.length === 1 ? (staff >= 2 ? "left" : "right") : pi === 0 ? "right" : "left";
                const note: Note = { midi, start: absStart, dur: absDur, hand };
                all.push({ note, part: pi });
                if (tieTypes.includes("start")) open.set(key, note);
              }
            }
          }
          if (!isChord) {
            local += dur;
            maxLocal = Math.max(maxLocal, local);
          }
        }
      }
      cursor = measureStart + Math.max(maxLocal, local);
      if (pi === 0 && mi === 0) firstMeasureLen = (cursor - measureStart) / divisions;
    });
  });

  // Ô nhịp lấy đà: đệm khoảng lặng để vạch nhịp thẳng hàng.
  const shift = firstMeasureLen > 0 && firstMeasureLen < nominal - 1e-6 ? nominal - firstMeasureLen : 0;

  // Nếu nhiều part (>2) thì chia tay theo cao độ trung bình của từng part.
  if (parts.length > 2) {
    const sums = new Map<number, { sum: number; n: number }>();
    for (const { note, part } of all) {
      const s = sums.get(part) ?? { sum: 0, n: 0 };
      s.sum += note.midi;
      s.n++;
      sums.set(part, s);
    }
    for (const { note, part } of all) {
      const s = sums.get(part)!;
      note.hand = s.sum / s.n >= 60 ? "right" : "left";
    }
  }

  const notes = all
    .map(({ note }) => ({
      ...note,
      start: quantize(note.start + shift),
      dur: Math.max(0.25, quantize(note.dur)),
    }))
    .sort((a, b) => a.start - b.start || a.midi - b.midi);

  return {
    title,
    composer,
    level: levelFor(notes),
    bpm: bpm || 100,
    timeSig,
    fifths,
    minor,
    notes,
  };
}

/** Ước lượng độ khó từ mật độ nốt và tầm âm. */
export function levelFor(notes: Note[]): Piece["level"] {
  if (notes.length === 0) return 1;
  const end = Math.max(...notes.map((n) => n.start + n.dur));
  const density = notes.length / Math.max(1, end);
  const hands = new Set(notes.map((n) => n.hand)).size;
  const score = density + (hands > 1 ? 1 : 0) + (notes.some((n) => n.dur <= 0.25) ? 1 : 0);
  if (score < 1.2) return 1;
  if (score < 2) return 2;
  if (score < 3) return 3;
  if (score < 4) return 4;
  return notes.length > 600 ? 6 : 5;
}
