"use client";

import Link from "next/link";
import { Check, Lock, Play } from "lucide-react";
import { lessonStates } from "@/lib/achievements";
import { LESSONS, LEVELS } from "@/lib/curriculum";
import type { Level } from "@/lib/music/types";
import { useProgress } from "@/lib/store/progress";
import { cn } from "@/lib/utils";

/** Bản đồ lộ trình: con đường uốn lượn, bài chưa mở mờ đi nhưng vẫn bấm được. */
export function SkillMap() {
  const { pieces, lessonsDone } = useProgress();
  const states = lessonStates(pieces, lessonsDone);

  return (
    <div className="overflow-hidden rounded-xl border bg-card p-4">
      {([1, 2, 3, 4, 5, 6] as Level[]).map((lv) => (
        <div key={lv}>
          <p className="py-2 text-center text-xs font-bold uppercase tracking-wide text-muted-foreground">{LEVELS[lv].name}</p>
          <ol className="flex flex-col items-center">
            {LESSONS.map((l, i) => {
              if (l.level !== lv) return null;
              const state = states[i];
              const current = state === "open" && states.indexOf("open") === i;
              return (
                <li key={l.id} className="py-1.5" style={{ transform: `translateX(${Math.round(Math.sin(i * 0.9) * 70)}px)` }}>
                  <Link href={`/learn/${l.id}/`} className="group flex w-44 flex-col items-center gap-1 text-center" aria-label={`Bài ${i + 1}: ${l.title}${state === "done" ? ", đã xong" : state === "locked" ? ", chưa mở" : ""}`}>
                    <span
                      className={cn(
                        "grid size-14 place-items-center rounded-full border-4 shadow-md transition-transform group-hover:scale-110",
                        state === "done" && "border-good bg-good text-black",
                        state === "open" && "border-hand-right bg-hand-right text-hand-ink",
                        state === "locked" && "border-border bg-muted text-muted-foreground opacity-60",
                        current && "ring-8 ring-hand-right/25 motion-safe:animate-pulse",
                      )}
                    >
                      {state === "done" ? <Check className="size-6" /> : state === "open" ? <Play className="size-6" /> : <Lock className="size-5" />}
                    </span>
                    <span className={cn("text-xs font-medium leading-tight", state === "locked" && "text-muted-foreground")}>{l.title}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>
      ))}
    </div>
  );
}
