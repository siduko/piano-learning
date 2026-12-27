"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink, Play } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConceptStep } from "@/components/lesson/concept-step";
import { LessonDrills } from "@/components/lesson/lesson-drills";
import { LESSON_BY_ID, LEVELS, lessonProgress, nextLessonAfter } from "@/lib/curriculum";
import { useHydrated } from "@/lib/hooks";
import { PIECE_BY_ID } from "@/lib/music/pieces";
import { summarize } from "@/lib/music/piece-utils";
import { useProgress } from "@/lib/store/progress";
import { cn } from "@/lib/utils";

const PRACTICE_HASH = "#thuc-hanh";
const subscribeHash = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};

export function LessonView({ id }: { id: string }) {
  // key: đổi bài thì quay về bước đầu
  // chờ nạp tiến độ: để mở đúng chỗ đã dừng và không ghi đè dữ liệu đã lưu
  return useHydrated() ? <Lesson key={id} id={id} /> : null;
}

function Lesson({ id }: { id: string }) {
  const lesson = LESSON_BY_ID[id];
  const { pieces, lessonsDone, completeLesson, visitLesson, setLessonStep } = useProgress();
  const savedStep = useProgress((s) => s.lessonStep[id]);
  const prog = lessonProgress(lesson, pieces, lessonsDone);
  const next = nextLessonAfter(id);
  const hash = useSyncExternalStore(subscribeHash, () => window.location.hash, () => "");
  const [picked, setPicked] = useState<number | null>(null);
  const [solved, setSolved] = useState<ReadonlySet<number>>(new Set());
  const last = lesson.concepts.length;
  const step = picked ?? (hash === PRACTICE_HASH ? last : Math.min(savedStep ?? 0, last));
  const concept = lesson.concepts[step];
  const go = (i: number) => {
    setPicked(i);
    setLessonStep(id, i);
  };

  useEffect(() => visitLesson(id), [id, visitLesson]);
  // vào thẳng phần thực hành bằng liên kết thì cũng nhớ bước đó
  useEffect(() => {
    if (hash === PRACTICE_HASH) setLessonStep(id, last);
  }, [hash, id, last, setLessonStep]);

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-8">
      <div className="space-y-2">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link href="/learn">
            <ArrowLeft className="size-4" /> Lộ trình
          </Link>
        </Button>
        <p className="text-sm text-muted-foreground">
          {LEVELS[lesson.level].name} · mục tiêu: {lesson.goal}
        </p>
        <h1 className="text-xl font-bold">{lesson.title}</h1>
        {prog.complete ? (
          <Badge className="gap-1">
            <CheckCircle2 className="size-3" /> Đã hoàn thành
          </Badge>
        ) : null}
        <nav aria-label="Các bước của bài" className="flex gap-1.5">
          {Array.from({ length: last + 1 }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-label={i === last ? "Thực hành" : `Bước ${i + 1}: ${lesson.concepts[i].title}`}
              aria-current={i === step ? "step" : undefined}
              onClick={() => go(i)}
              className="flex-1 py-2"
            >
              <span
                className={cn(
                  "block h-2 rounded-full",
                  i === step ? "bg-hand-right" : solved.has(i) || i < step ? "bg-foreground" : "bg-border",
                )}
              />
            </button>
          ))}
        </nav>
      </div>

      {concept ? (
        <>
          <ConceptStep key={step} concept={concept} onSolved={() => setSolved((s) => new Set(s).add(step))} />
          <div className="flex items-center justify-between gap-3 border-t pt-4">
            <Button variant="ghost" disabled={step === 0} onClick={() => go(step - 1)}>
              <ArrowLeft className="size-4" /> Bước trước
            </Button>
            <Button size="lg" variant={solved.has(step) || !concept.visual ? "default" : "outline"} onClick={() => go(step + 1)}>
              {step + 1 === last ? "Sang thực hành" : "Bước tiếp"} <ArrowRight className="size-4" />
            </Button>
          </div>
        </>
      ) : (
      <>
      <section className="space-y-4">
        <h2 className="text-3xl font-extrabold">Thực hành</h2>
        <LessonDrills lesson={lesson} />
        {lesson.exercises.map((ex, i) => {
          if (ex.kind === "drill") return null;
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
      </>
      )}
    </div>
  );
}
