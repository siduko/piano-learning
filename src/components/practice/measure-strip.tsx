import { cn } from "@/lib/utils";

interface Props {
  total: number;
  loop: { from: number; to: number } | null;
  scores: Map<number, number>;
  wrong: Set<number>;
  disabled: boolean;
  onToggle: (measure: number) => void;
}

/** Dải ô nhịp: chọn đoạn lặp và thấy ngay ô nào còn vấp. */
export function MeasureStrip({ total, loop, scores, wrong, disabled, onToggle }: Props) {
  return (
    <div className="flex items-center gap-3 border-b bg-card px-3 py-1.5">
      <span className="hidden shrink-0 text-xs font-semibold sm:inline">Chọn ô để luyện riêng</span>
      <div className="flex gap-1 overflow-x-auto p-0.5">
        {Array.from({ length: total }, (_, m) => {
          const bad = wrong.has(m) || (scores.get(m) ?? 100) < 85;
          const inLoop = !!loop && m >= loop.from && m <= loop.to;
          return (
            <button
              key={m}
              type="button"
              disabled={disabled}
              aria-pressed={inLoop}
              aria-label={`Ô nhịp ${m + 1}${bad ? ", còn vấp" : ""}`}
              onClick={() => onToggle(m)}
              className={cn(
                "h-8 min-w-10 shrink-0 rounded border-2 text-xs font-semibold tabular-nums disabled:opacity-60",
                inLoop ? "border-hand-right" : "border-border",
                bad ? "bg-hand-left text-hand-ink" : inLoop && "bg-accent",
              )}
            >
              {m + 1}
              {bad ? " !" : ""}
            </button>
          );
        })}
      </div>
    </div>
  );
}
