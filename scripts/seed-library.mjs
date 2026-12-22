// Sinh các bài mẫu cho thư viện công khai từ DSL rồi dựng lại index.json.
// Chạy: pnpm library:seed   (Node >= 22.18 hoặc 24, hỗ trợ chạy .ts trực tiếp)
import { writeFileSync, mkdirSync } from "node:fs";
import { buildPiece } from "../src/lib/music/dsl.ts";

const OUT = new URL("../public/library/pieces/", import.meta.url);
mkdirSync(OUT, { recursive: true });

const toFile = (p) => ({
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
  notes: p.notes.map((n) => [n.midi, n.start, n.dur, n.hand === "right" ? "r" : "l"]),
});

const pieces = [
  buildPiece({
    id: "frere-jacques",
    title: "Frère Jacques",
    composer: "Dân ca Pháp",
    level: 1,
    bpm: 100,
    tags: ["reading", "right-hand"],
    rh: "C4:q D4:q E4:q C4:q | C4:q D4:q E4:q C4:q | E4:q F4:q G4:h | E4:q F4:q G4:h | G4:e A4:e G4:e F4:e E4:q C4:q | G4:e A4:e G4:e F4:e E4:q C4:q | C4:q G3:q C4:h | C4:q G3:q C4:h",
  }),
  buildPiece({
    id: "ode-to-joy-full",
    title: "Ode to Joy (đầy đủ 16 ô nhịp)",
    composer: "L. v. Beethoven",
    level: 2,
    bpm: 108,
    tags: ["both-hands", "reading"],
    rh: [
      "E4:q E4:q F4:q G4:q | G4:q F4:q E4:q D4:q | C4:q C4:q D4:q E4:q | E4:q. D4:e D4:h",
      "E4:q E4:q F4:q G4:q | G4:q F4:q E4:q D4:q | C4:q C4:q D4:q E4:q | D4:q. C4:e C4:h",
      "D4:q D4:q E4:q C4:q | D4:q E4:e F4:e E4:q C4:q | D4:q E4:e F4:e E4:q D4:q | C4:q D4:q G3:h",
      "E4:q E4:q F4:q G4:q | G4:q F4:q E4:q D4:q | C4:q C4:q D4:q E4:q | D4:q. C4:e C4:h",
    ].join(" | "),
    lh: [
      "C3:w | G2:w | C3:w | G2:w",
      "C3:w | G2:w | C3:w | G2:h C3:h",
      "G2:w | G2:w | G2:w | C3:h G2:h",
      "C3:w | G2:w | C3:w | G2:h C3:h",
    ].join(" | "),
  }),
  buildPiece({
    id: "d-major-scale",
    title: "Gam Rê trưởng (2 thăng)",
    level: 3,
    bpm: 84,
    fifths: 2,
    tags: ["scales", "accidentals", "right-hand"],
    rh: "D4:q/1 E4:q/2 F#4:q/3 G4:q/1 | A4:q/2 B4:q/3 C#5:q/4 D5:q/5 | D5:q/5 C#5:q/4 B4:q/3 A4:q/2 | G4:q/1 F#4:q/3 E4:q/2 D4:q/1",
  }),
  buildPiece({
    id: "a-major-scale",
    title: "Gam La trưởng (3 thăng)",
    level: 3,
    bpm: 84,
    fifths: 3,
    tags: ["scales", "accidentals", "right-hand"],
    rh: "A4:q/1 B4:q/2 C#5:q/3 D5:q/1 | E5:q/2 F#5:q/3 G#5:q/4 A5:q/5 | A5:q/5 G#5:q/4 F#5:q/3 E5:q/2 | D5:q/1 C#5:q/3 B4:q/2 A4:q/1",
  }),
];

for (const p of pieces) {
  const name = `${p.id}.json`;
  writeFileSync(new URL(name, OUT), JSON.stringify(toFile(p)) + "\n");
  console.log("✔", name, p.notes.length, "notes");
}
