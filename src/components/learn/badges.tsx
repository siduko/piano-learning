"use client";

import { achievements, lessonStates } from "@/lib/achievements";
import { useInsights } from "@/lib/store/insights";
import { streakDays, useProgress } from "@/lib/store/progress";
import { cn } from "@/lib/utils";

export function Badges() {
  const { pieces, lessonsDone, daily } = useProgress();
  const highScores = useInsights((s) => s.highScores);
  const list = achievements({
    pieces,
    lessonsCompleted: lessonStates(pieces, lessonsDone).filter((s) => s === "done").length,
    streak: streakDays(daily),
    totalSeconds: Object.values(daily).reduce((a, b) => a + b, 0),
    highScores,
  });

  return (
    <section className="space-y-3">
      <h2 className="text-xl font-semibold">
        Huy hiệu · {list.filter((a) => a.earned).length}/{list.length}
      </h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
        {list.map((a) => (
          <div key={a.id} className={cn("rounded-xl border p-3 text-center", a.earned ? "border-warn bg-warn/10" : "bg-card")}>
            <p className={cn("text-3xl", !a.earned && "opacity-30 grayscale")} aria-hidden="true">
              {a.icon}
            </p>
            <p className="mt-1 text-sm font-semibold">{a.title}</p>
            <p className="text-xs text-muted-foreground">{a.detail}</p>
            <p className="mt-1 text-xs tabular-nums">{a.earned ? "Đã đạt" : `${a.value}/${a.goal}`}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
