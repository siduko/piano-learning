"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink, Play } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LessonVisual } from "@/components/lesson-visual";
import { NoteDrill } from "@/components/note-drill";
import { LESSON_BY_ID, LEVELS, drillStatKey, lessonProgress, nextLessonAfter } from "@/lib/curriculum";
import { PIECE_BY_ID } from "@/lib/music/pieces";
import { summarize } from "@/lib/music/piece-utils";
import { useProgress } from "@/lib/store/progress";

export function LessonView({ id }: { id: string }) {
  const lesson = LESSON_BY_ID[id];
  const { pieces, lessonsDone, completeLesson } = useProgress();
  const prog = lessonProgress(lesson, pieces, lessonsDone);
  const next = nextLessonAfter(id);

  return (
    <div className="mx-auto max-w-3xl space-y-8 p-4 md:p-8">
      <div>
        <Button asChild variant="ghost" size="sm" className="-ml-2 mb-2">
          <Link href="/learn">
            <ArrowLeft className="size-4" /> Lộ trình
          </Link>
        </Button>
        <p className="text-sm text-muted-foreground">{LEVELS[lesson.level].name}</p>
        <h1 className="text-3xl font-bold">{lesson.title}</h1>
        <p className="mt-1 text-muted-foreground">🎯 {lesson.goal}</p>
        {prog.complete ? (
          <Badge className="mt-2 gap-1">
            <CheckCircle2 className="size-3" /> Đã hoàn thành
          </Badge>
        ) : null}
      </div>

      <section className="space-y-6">
        {lesson.concepts.map((c, i) => (
          <article key={i} className="space-y-3">
            <h2 className="text-lg font-semibold">
              {i + 1}. {c.title}
            </h2>
            <p className="leading-relaxed text-muted-foreground">{c.body}</p>
            {c.visual ? <LessonVisual v={c.visual} /> : null}
          </article>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Thực hành</h2>
        {lesson.exercises.map((ex, i) => {
          if (ex.kind === "drill") {
            return (
              <div key={ex.drill.id} className="space-y-2">
                <h3 className="text-sm font-medium text-muted-foreground">{ex.drill.title}</h3>
                <NoteDrill drill={ex.drill} />
              </div>
            );
          }
          if (ex.kind === "link") {
            return (
              <Button key={i} asChild size="lg">
                <Link href={ex.href}>
                  <ExternalLink className="size-4" /> {ex.label}
                </Link>
              </Button>
            );
          }
          const p = PIECE_BY_ID[ex.pieceId];
          if (!p) return null;
          const s = pieces[p.id];
          const sum = summarize(p);
          return (
            <Card key={ex.pieceId}>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center justify-between gap-2 text-base">
                  <span>{p.title}</span>
                  {s ? (
                    <Badge variant={s.best >= 70 ? "default" : "secondary"}>
                      {s.best >= 70 ? "✓ " : ""}
                      {s.best}%
                    </Badge>
                  ) : (
                    <Badge variant="outline">Chưa chơi</Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {p.description ? <p className="text-sm text-muted-foreground">{p.description}</p> : null}
                <p className="text-xs text-muted-foreground">
                  {sum.measures} ô nhịp · ♩={p.bpm} · {sum.rh ? "tay phải" : ""}
                  {sum.rh && sum.lh ? " + " : ""}
                  {sum.lh ? "tay trái" : ""}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button asChild size="sm">
                    <Link href={`/practice?piece=${p.id}&mode=wait&lesson=${id}`}>
                      <Play className="size-4" /> Học từng nốt
                    </Link>
                  </Button>
                  <Button asChild size="sm" variant="secondary">
                    <Link href={`/practice?piece=${p.id}&mode=play&lesson=${id}`}>Chấm điểm</Link>
                  </Button>
                  <Button asChild size="sm" variant="ghost">
                    <Link href={`/practice?piece=${p.id}&mode=watch&lesson=${id}`}>Xem mẫu</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </section>

      <footer className="flex items-center justify-between border-t pt-4">
        {!prog.complete ? (
          <Button variant="outline" onClick={() => completeLesson(id)}>
            Đánh dấu đã xong
          </Button>
        ) : (
          <span className="text-sm text-muted-foreground">
            {prog.ok}/{prog.total} bài tập đạt
          </span>
        )}
        {next ? (
          <Button asChild>
            <Link href={`/learn/${next.id}/`}>
              Bài tiếp: {next.title} <ArrowRight className="size-4" />
            </Link>
          </Button>
        ) : null}
      </footer>
    </div>
  );
}

export { drillStatKey };
