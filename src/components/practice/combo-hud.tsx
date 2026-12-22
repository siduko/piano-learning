import type { Combo } from "@/lib/scoring/combo";
import { cn } from "@/lib/utils";

const TONE = { good: "text-good", warn: "text-warn", bad: "text-bad" };

export function ComboHud({ combo }: { combo: Combo }) {
  if (!combo.seq) return null;
  return (
    <>
      {/* nền sáng dần theo combo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
        style={{ opacity: Math.min(1, combo.combo / 25), boxShadow: "inset 0 0 90px 8px var(--hand-right)" }}
      />
      <div className="pointer-events-none absolute left-1/2 top-9 z-20 -translate-x-1/2 text-center">
        <p key={combo.seq} className={cn("fx-pop rounded-full bg-foreground/85 px-4 py-0.5 text-2xl font-extrabold", TONE[combo.tone])}>
          {combo.label}
        </p>
        {combo.combo >= 3 ? (
          <p key={combo.combo} className="fx-pop text-lg font-bold tabular-nums">
            Combo ×{combo.combo}
          </p>
        ) : null}
      </div>
    </>
  );
}
