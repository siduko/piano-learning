"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { NoteDrill } from "@/components/note-drill";
import { Button } from "@/components/ui/button";
import { drillStatKey, type Lesson } from "@/lib/curriculum";
import { useProgress } from "@/lib/store/progress";

/** Mỗi lúc chỉ mở một bài kiểm tra: bài nào đang mở mới nghe đàn và chấm điểm. */
export function LessonDrills({ lesson }: { lesson: Lesson }) {
  const drills = lesson.exercises.flatMap((e) => (e.kind === "drill" ? [e.drill] : []));
  const pieces = useProgress((s) => s.pieces);
  const setLessonDrill = useProgress((s) => s.setLessonDrill);
  const passed = (id: string) => (pieces[drillStatKey(id)]?.best ?? 0) >= 80;
  // chọn một lần lúc mở, để đạt điểm xong màn kết quả không bị chuyển đi
  const [activeId, setActive] = useState(() => {
    const saved = useProgress.getState().lessonDrill[lesson.id];
    const open = drills.filter((d) => !passed(d.id));
    return (open.find((d) => d.id === saved) ?? open[0] ?? drills.find((d) => d.id === saved) ?? drills[0])?.id;
  });
  const index = drills.findIndex((d) => d.id === activeId);
  const active = drills[index];
  if (!active) return null;

  const select = (id: string) => {
    setActive(id);
    setLessonDrill(lesson.id, id);
  };
  const next = drills[index + 1];

  return (
    <div className="space-y-2">
      {drills.length > 1 ? (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Chọn bài kiểm tra">
          {drills.map((d, i) => (
            <Button key={d.id} size="sm" variant={d.id === active.id ? "default" : "outline"} aria-pressed={d.id === active.id} onClick={() => select(d.id)}>
              {passed(d.id) ? <CheckCircle2 className="size-4" /> : null}
              {i + 1}. {d.title}
            </Button>
          ))}
        </div>
      ) : (
        <h3 className="text-sm font-medium text-muted-foreground">{active.title}</h3>
      )}
      <NoteDrill key={active.id} drill={active} onNext={next ? () => select(next.id) : undefined} />
    </div>
  );
}
