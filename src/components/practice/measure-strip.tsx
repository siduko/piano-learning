import { weakestMeasure } from "@/lib/insights";
import { cn } from "@/lib/utils";

interface Props {
  total: number;
  loop: { from: number; to: number } | null;
  scores: Map<number, number>;
  wrong: Set<number>;
  /** điểm tích luỹ qua các lượt */
  heat?: Record<number, number>;
  disabled: boolean;
  onToggle: (measure: number) => void;
}

/** Dải ô nhịp: chọn đoạn lặp và thấy ngay ô nào còn vấp. */
export function MeasureStrip({ total, loop, scores, wrong, heat = {}, disabled, onToggle }: Props) {
  const weakest = weakestMeasure(heat);
  return (
    <div className="flex items-center gap-3 border-b bg-card px-3 py-1.5">
      <span className="hidden shrink-0 text-xs font-semibold sm:inline">Chọn ô để luyện riêng</span>
      <div className="flex gap-1 overflow-x-auto p-0.5">
        {Array.from({ length: total }, (_, m) => {
          const score = scores.get(m) ?? heat[m];
          const bad = wrong.has(m) || (score ?? 100) < 85;
          // càng yếu càng đậm
          const strength = score === undefined ? 70 : Math.min(100, 30 + (85 - score));
          const inLoop = !!loop && m >= loop.from && m <= loop.to;
          return (
            <button
              key={m}
              type="button"
              disabled={disabled}
              aria-pressed={inLoop}
              aria-label={`Ô nhịp ${m + 1}${bad ? ", còn vấp" : ""}`}
              title={score === undefined ? undefined : `Ô ${m + 1}: ${score}%`}
              onClick={() => onToggle(m)}
              className={cn(
                "h-8 min-w-10 shrink-0 rounded border-2 text-xs font-semibold tabular-nums disabled:opacity-60",
                inLoop ? "border-hand-right" : "border-border",
                inLoop && "bg-accent",
              )}
              style={bad ? { background: `color-mix(in oklab, var(--bad) ${strength}%, var(--card))` } : undefined}
            >
              {m + 1}
              {bad ? " !" : ""}
            </button>
          );
        })}
      </div>
      {weakest !== null && weakest < total ? (
        <button
          type="button"
          disabled={disabled}
          onClick={() => !(loop?.from === weakest && loop.to === weakest) && onToggle(weakest)}
          className="h-8 shrink-0 rounded border-2 border-bad px-2 text-xs font-semibold disabled:opacity-60"
        >
          Luyện ô yếu nhất ({weakest + 1})
        </button>
      ) : null}
    </div>
  );
}
