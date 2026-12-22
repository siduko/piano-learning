import { staffPosition } from "@/lib/music/staff-position";
import { noteNameVi } from "@/lib/music/theory";

const LINE_GAP = 18;
const BOTTOM = 96;
const y = (step: number) => BOTTOM - step * (LINE_GAP / 2);

/** Khuông nhạc tối giản hiện đúng một nốt, đổi ngay khi bấm phím. */
export function NoteStaff({ midi }: { midi: number }) {
  const p = staffPosition(midi);
  const ledger: number[] = [];
  for (let s = -2; s >= p.step; s -= 2) ledger.push(s);
  for (let s = 10; s <= p.step; s += 2) ledger.push(s);
  const down = p.step >= 4;
  const name = `${noteNameVi(midi)}${Math.floor(midi / 12) - 1}`;
  const clef = p.clef === "treble" ? "Khoá Sol" : "Khoá Fa";

  return (
    <svg viewBox="0 -24 300 200" className="h-48 w-full max-w-xs" role="img" aria-label={`Nốt ${name}, ${clef}`}>
      {[0, 2, 4, 6, 8].map((s) => (
        <line key={s} x1="0" x2="300" y1={y(s)} y2={y(s)} stroke="currentColor" strokeWidth="1.2" />
      ))}
      {ledger.map((s) => (
        <line key={s} x1="140" x2="180" y1={y(s)} y2={y(s)} stroke="currentColor" strokeWidth="1.6" />
      ))}
      <g className="text-hand-right">
        <ellipse cx="160" cy={y(p.step)} rx="11" ry="8" fill="currentColor" transform={`rotate(-20 160 ${y(p.step)})`} />
        <line x1={down ? 150 : 170} x2={down ? 150 : 170} y1={y(p.step)} y2={y(p.step) + (down ? 46 : -46)} stroke="currentColor" strokeWidth="2" />
        {p.sharp ? (
          <text x="132" y={y(p.step) + 8} fontSize="24" fill="currentColor">
            ♯
          </text>
        ) : null}
      </g>
      <text x="0" y="-8" fontSize="13" fill="currentColor">
        {clef}
        {p.octaves ? ` · ghi ${p.octaves > 0 ? "thấp" : "cao"} ${Math.abs(p.octaves)} quãng tám` : ""}
      </text>
      <text x="230" y="150" fontSize="22" fontWeight="600" fill="currentColor">
        {name}
      </text>
    </svg>
  );
}
