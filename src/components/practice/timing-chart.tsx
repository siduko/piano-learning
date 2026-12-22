import type { HitSample } from "@/lib/engine/practice-engine";

const W = 520;
const H = 120;

function Scatter({ title, hits, value, min, max, top, bottom, zero }: {
  title: string;
  hits: HitSample[];
  value: (h: HitSample) => number;
  min: number;
  max: number;
  top: string;
  bottom: string;
  zero?: number;
}) {
  const first = Math.min(...hits.map((h) => h.beat));
  const span = Math.max(1, Math.max(...hits.map((h) => h.beat)) - first);
  const y = (v: number) => H - 8 - ((Math.max(min, Math.min(max, v)) - min) / (max - min)) * (H - 16);
  return (
    <figure>
      <figcaption className="mb-1 text-xs text-muted-foreground">{title}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg border" role="img" aria-label={title}>
        {zero !== undefined ? <line x1="0" x2={W} y1={y(zero)} y2={y(zero)} stroke="currentColor" opacity="0.3" strokeDasharray="4 4" /> : null}
        <text x="4" y="12" fontSize="10" fill="currentColor" opacity="0.6">
          {top}
        </text>
        <text x="4" y={H - 4} fontSize="10" fill="currentColor" opacity="0.6">
          {bottom}
        </text>
        {hits.map((h, i) => (
          <circle
            key={i}
            cx={8 + ((h.beat - first) / span) * (W - 16)}
            cy={y(value(h))}
            r="3.5"
            fill={h.hand === "right" ? "var(--hand-right)" : "var(--hand-left)"}
            opacity="0.85"
          />
        ))}
      </svg>
    </figure>
  );
}

/** Mỗi nốt một chấm: lệch nhịp và (nếu dùng đàn MIDI) lực phím. */
export function TimingChart({ hits }: { hits: HitSample[] }) {
  if (hits.length < 2) return null;
  const midi = hits.filter((h) => h.source === "midi");
  return (
    <div className="space-y-2">
      <Scatter title="Lệch nhịp từng nốt (xanh: tay phải · cam: tay trái)" hits={hits} value={(h) => h.deltaMs} min={-250} max={250} zero={0} top="Muộn" bottom="Sớm" />
      {midi.length >= 2 ? <Scatter title="Lực phím từng nốt" hits={midi} value={(h) => h.velocity} min={0} max={127} top="Mạnh" bottom="Nhẹ" /> : null}
    </div>
  );
}
