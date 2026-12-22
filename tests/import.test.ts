// @vitest-environment jsdom
import { Midi } from "@tonejs/midi";
import { describe, expect, it } from "vitest";
import { zipSync, strToU8 } from "fflate";
import { parseBytes, detectFormat, PdfImportError } from "../src/lib/import";
import { parseMusicXml } from "../src/lib/import/musicxml";
import { fromPieceFile, toPieceFile } from "../src/lib/import/piece-file";
import { BUILTIN_PIECES } from "../src/lib/music/pieces";

const XML = `<?xml version="1.0" encoding="UTF-8"?>
<score-partwise version="3.1">
  <work><work-title>Test Piece</work-title></work>
  <identification><creator type="composer">Tester</creator></identification>
  <part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
  <part id="P1">
    <measure number="1">
      <attributes><divisions>2</divisions><key><fifths>1</fifths></key><time><beats>3</beats><beat-type>4</beat-type></time><staves>2</staves></attributes>
      <direction><sound tempo="90"/></direction>
      <note><pitch><step>G</step><octave>4</octave></pitch><duration>2</duration><staff>1</staff></note>
      <note><chord/><pitch><step>B</step><octave>4</octave></pitch><duration>2</duration><staff>1</staff></note>
      <note><pitch><step>F</step><alter>1</alter><octave>4</octave></pitch><duration>2</duration><staff>1</staff><tie type="start"/></note>
      <note><rest/><duration>2</duration><staff>1</staff></note>
      <backup><duration>6</duration></backup>
      <note><pitch><step>G</step><octave>2</octave></pitch><duration>6</duration><staff>2</staff></note>
    </measure>
    <measure number="2">
      <note><pitch><step>F</step><alter>1</alter><octave>4</octave></pitch><duration>4</duration><staff>1</staff><tie type="stop"/></note>
      <note><rest/><duration>2</duration><staff>1</staff></note>
      <backup><duration>6</duration></backup>
      <note><pitch><step>D</step><octave>3</octave></pitch><duration>6</duration><staff>2</staff></note>
    </measure>
  </part>
</score-partwise>`;

describe("MusicXML", () => {
  it("parses notes, chords, ties, staves, key/time/tempo", () => {
    const p = parseMusicXml(XML);
    expect(p.title).toBe("Test Piece");
    expect(p.composer).toBe("Tester");
    expect(p.fifths).toBe(1);
    expect(p.timeSig).toEqual([3, 4]);
    expect(p.bpm).toBe(90);
    const rh = p.notes.filter((n) => n.hand === "right");
    const lh = p.notes.filter((n) => n.hand === "left");
    expect(rh.map((n) => n.midi).sort()).toEqual([66, 67, 71]);
    // F#4 nối ô nhịp 1→2 gộp thành một nốt dài 1 + 2 = 3 beat
    const fs = rh.find((n) => n.midi === 66)!;
    expect(fs.start).toBe(1);
    expect(fs.dur).toBe(3);
    expect(lh.map((n) => [n.midi, n.start])).toEqual([[43, 0], [50, 3]]);
  });
  it("reads .mxl archives", () => {
    const zip = zipSync({
      "META-INF/container.xml": strToU8(`<container><rootfiles><rootfile full-path="score.xml"/></rootfiles></container>`),
      "score.xml": strToU8(XML),
    });
    const piece = parseBytes(zip, "demo.mxl");
    expect(piece.title).toBe("Test Piece");
    expect(piece.notes.length).toBe(5);
  });
});

describe("MIDI", () => {
  it("round-trips a generated MIDI file and splits hands by pitch", () => {
    const m = new Midi();
    m.header.setTempo(120);
    m.header.timeSignatures.push({ ticks: 0, timeSignature: [3, 4] });
    const t = m.addTrack();
    t.addNote({ midi: 72, time: 0, duration: 0.5 });
    t.addNote({ midi: 48, time: 0.5, duration: 1 });
    const bytes = m.toArray();
    expect(detectFormat("x", bytes)).toBe("midi");
    const p = parseBytes(bytes, "demo-song.mid");
    expect(p.bpm).toBe(120);
    expect(p.timeSig).toEqual([3, 4]);
    expect(p.notes).toHaveLength(2);
    expect(p.notes.find((n) => n.midi === 72)!.hand).toBe("right");
    expect(p.notes.find((n) => n.midi === 48)!.hand).toBe("left");
    expect(p.notes.find((n) => n.midi === 48)!.start).toBe(1);
  });
});

describe("PDF", () => {
  const pdf = new TextEncoder().encode("%PDF-1.7\n");
  it("is recognised by extension or content and asks for conversion", () => {
    expect(() => detectFormat("Fur Elise.PDF")).toThrow(PdfImportError);
    expect(() => parseBytes(pdf, "download")).toThrow(PdfImportError);
    expect(() => parseBytes(pdf, "score.pdf")).toThrow(PdfImportError);
  });
});

describe("piece JSON", () => {
  it("round-trips built-in pieces", () => {
    for (const p of BUILTIN_PIECES) {
      const back = fromPieceFile(toPieceFile(p));
      expect(back.notes.length).toBe(p.notes.length);
      expect(back.timeSig).toEqual(p.timeSig);
    }
  });
  it("rejects wrong versions", () => {
    // @ts-expect-error intentionally invalid
    expect(() => fromPieceFile({ version: 2, notes: [] })).toThrow();
  });
});
