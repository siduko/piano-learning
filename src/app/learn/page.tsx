"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, ChevronRight, Circle, Clock, Eye, Lock } from "lucide-react";
import { Badges } from "@/components/learn/badges";
import { DailyGoal } from "@/components/learn/daily-goal";
import { SkillMap } from "@/components/learn/skill-map";
import { Segmented } from "@/components/segmented";
import { Badge } from "@/components/ui/badge";
import { LESSONS, LEVELS, lessonProgress } from "@/lib/curriculum";
import { nextLesson } from "@/lib/recommend";
import { useProgress } from "@/lib/store/progress";
import { cn } from "@/lib/utils";
import type { Level } from "@/lib/music/types";

export default function LearnPage() {
  const { pieces, lessonsDone, lastLesson } = useProgress();
  const [view, setView] = useState<"map" | "list">("map");
  const firstOpen = nextLesson(pieces, lessonsDone, lastLesson)?.id;

  return (
    <div className="mx-auto max-w-4xl space-y-8 p-4 md:p-8">
      <header>
        <h1 className="text-3xl font-bold">Lộ trình học</h1>
        <p className="mt-1 text-muted-foreground">
          Mỗi bài gồm hình minh hoạ trực quan và bài tập thực hành. Hoàn thành bài khi mọi bài tập đạt yêu cầu (nhạc ≥ 70%, bài kiểm tra ≥ 80%).
        </p>
      </header>

      <Link href="/reading" className="flex items-center gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-primary/60">
        <Eye className="size-6 shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block font-medium">Đọc nhạc nhanh</span>
          <span className="block text-sm text-muted-foreground">Mỗi lần một đoạn mới để luyện nhìn khuông và chơi theo nhịp.</span>
        </span>
        <ChevronRight className="size-5 shrink-0" />
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <DailyGoal />
        <Segmented
          value={view}
          onChange={setView}
          options={[
            { value: "map", label: "Bản đồ" },
            { value: "list", label: "Danh sách" },
          ]}
        />
      </div>

      {view === "map" ? <SkillMap /> : ([1, 2, 3, 4, 5, 6] as Level[]).map((lv) => (
        <section key={lv} className="space-y-3">
          <div>
            <h2 className="text-xl font-semibold">{LEVELS[lv].name}</h2>
            <p className="text-sm text-muted-foreground">{LEVELS[lv].blurb}</p>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {LESSONS.filter((l) => l.level === lv).map((l) => {
              const p = lessonProgress(l, pieces, lessonsDone);
              return (
                <Link
                  key={l.id}
                  href={`/learn/${l.id}/`}
                  className={cn(
                    "group flex gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-primary/60",
                    l.id === firstOpen && "border-primary ring-2 ring-primary/20",
                  )}
                >
                  {p.complete ? (
                    <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-good" />
                  ) : (
                    <Circle className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{l.title}</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">{l.goal}</p>
                    <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="size-3" /> {l.minutes} phút
                      {p.total > 0 ? (
                        <Badge variant="secondary">
                          {p.ok}/{p.total} bài tập
                        </Badge>
                      ) : null}
                      {l.id === firstOpen ? <Badge>{l.id === lastLesson ? "Đang học" : "Tiếp theo"}</Badge> : null}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
      <Badges />
      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <Lock className="size-3" /> Bạn có thể học bất kỳ bài nào, không bị khoá thứ tự.
      </p>
    </div>
  );
}
