import type { Combo } from "@/lib/scoring/combo";
import { cn } from "@/lib/utils";

const TONE = { good: "text-good", warn: "text-warn", bad: "text-bad" };
/** combo đạt mức này thì đầy thanh năng lượng */
const FULL = 25;

/** Thanh năng lượng ở góc sân khấu; nhận xét bay lên rồi tan, không che bản nhạc. */
export function ComboHud({ combo }: { combo: Combo }) {
  if (!combo.seq) return null;
  const energy = Math.min(1, combo.combo / FULL);
  return (
    <div className="pointer-events-none absolute bottom-3 right-3 z-20 flex flex-col items-end gap-1">
      <div className="relative h-6 w-32" aria-live="polite">
        <p
          key={combo.seq}
          className={cn("fx-float absolute bottom-0 right-0 whitespace-nowrap rounded-full bg-foreground/85 px-2.5 text-sm font-bold", TONE[combo.tone])}
        >
          {combo.label}
        </p>
      </div>
      <div className="flex flex-col items-center gap-1 rounded-full bg-background/80 p-1 shadow">
        <div
          className="relative h-14 w-2.5 sm:h-24 overflow-hidden rounded-full bg-foreground/15"
          role="meter"
          aria-label="Năng lượng combo"
          aria-valuemin={0}
          aria-valuemax={FULL}
          aria-valuenow={Math.min(FULL, combo.combo)}
        >
          <div
            className="absolute inset-x-0 bottom-0 rounded-full bg-gradient-to-t from-hand-right to-good transition-[height] duration-300"
            style={{ height: `${energy * 100}%`, boxShadow: energy >= 1 ? "0 0 10px var(--good)" : undefined }}
          />
        </div>
        <span className="min-w-7 text-center text-xs font-bold tabular-nums">×{combo.combo}</span>
      </div>
    </div>
  );
}
