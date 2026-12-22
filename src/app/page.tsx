"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { NoteStaff } from "@/components/home/note-staff";
import { PianoKeyboard } from "@/components/piano-keyboard";
import { Button } from "@/components/ui/button";
import { unlockAudio } from "@/lib/audio/synth";
import { LESSONS, LEVELS, drillStatKey, lessonProgress } from "@/lib/curriculum";
import { useHydrated, useNarrowScreen, usePressedKeys } from "@/lib/hooks";
import { useMidi } from "@/lib/input/midi";
import { pianoInput } from "@/lib/input/piano-input";
import { PIECE_BY_ID } from "@/lib/music/pieces";
import type { Level } from "@/lib/music/types";
import { nextLesson, recommend } from "@/lib/recommend";
import { reviewQueue } from "@/lib/review";
import { dayKey, streakDays, useProgress, type Attempt } from "@/lib/store/progress";
import { useSettings } from "@/lib/store/settings";
import { cn } from "@/lib/utils";

/** Tên và đường dẫn của một mục đã luyện (bài nhạc hoặc bài kiểm tra). */
function describe(id: string, history: Attempt[]) {
  for (const l of LESSONS) {
    for (const e of l.exercises) {
      if (e.kind === "drill" && drillStatKey(e.drill.id) === id) return { title: e.drill.title, href: `/learn/${l.id}/#thuc-hanh` };
    }
  }
  const title = PIECE_BY_ID[id]?.title ?? history.findLast((a) => a.pieceId === id)?.title ?? id;
  return { title, href: `/practice?piece=${encodeURIComponent(id)}&mode=play` };
}

export default function HomePage() {
  const ready = useHydrated();
  const { pieces, lessonsDone, history, daily } = useProgress();
  const connected = useMidi((s) => s.inputs.length > 0);
  const labels = useSettings((s) => s.noteLabels);
  const pressed = usePressedKeys();
  const narrow = useNarrowScreen();
  const [note, setNote] = useState(60);
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => pianoInput.subscribe((e) => e.type === "on" && setNote(e.midi)), []);

  const done = new Set(LESSONS.filter((l) => lessonProgress(l, pieces, lessonsDone).complete).map((l) => l.id));
  const next = nextLesson(pieces, lessonsDone);
  const selected = LESSONS.find((l) => l.id === picked) ?? next ?? LESSONS[0];
  const reviews = ready ? reviewQueue(pieces) : [];
  const tips = recommend(pieces, lessonsDone, history, connected).filter((r) => r.id !== "next" && !r.id.startsWith("review-"));
  const today = Math.round((daily[dayKey()] ?? 0) / 60);

  return (
    <div className="mx-auto max-w-6xl space-y-12 p-4 md:p-8">
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="max-w-xl text-4xl font-extrabold leading-tight md:text-5xl">Gõ một phím. Xem nó nằm đâu trên khuông.</h1>
          <NoteStaff midi={note} />
        </div>
        <div onPointerDown={() => void unlockAudio()}>
          <PianoKeyboard
            lo={narrow ? 60 : 48}
            hi={83}
            height={180}
            labels={labels}
            pressed={pressed}
            marks={new Map([[note, { hand: "right" as const }]])}
            onDown={(m) => pianoInput.noteOn(m, 90, "screen")}
            onUp={(m) => pianoInput.noteOff(m, "screen")}
          />
        </div>
        <div className="flex flex-wrap items-center gap-4 border-b pb-6">
          <div className="min-w-0 flex-1 basis-72">
            <p className="text-lg font-semibold">{next ? `Tiếp theo: ${next.title}` : "Bạn đã xong cả lộ trình"}</p>
            <p className="text-muted-foreground">{next ? `${next.minutes} phút · ${next.goal}` : "Chọn một bản nhạc để chơi tiếp."}</p>
            {ready ? (
              <p className="mt-1 text-sm text-muted-foreground">
                Chuỗi {streakDays(daily)} ngày · hôm nay {today} phút
              </p>
            ) : null}
          </div>
          <Button asChild size="lg" className="h-13 px-7">
            <Link href={next ? `/learn/${next.id}/` : "/library"}>{next ? "Vào bài học" : "Mở thư viện"}</Link>
          </Button>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-2xl font-bold">{LESSONS.length} bài, như một dãy phím</h2>
          <p className="text-sm text-muted-foreground">Phím đen: đã xong · phím xanh: tiếp theo · phím trắng: chưa học</p>
        </div>
        <div className="flex flex-wrap items-start gap-x-4 gap-y-4">
          {([1, 2, 3, 4, 5, 6] as Level[]).map((lv) => (
            <div key={lv}>
              <div className="flex h-28 items-start gap-1">
                {LESSONS.filter((l) => l.level === lv).map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    aria-label={`${l.title}${done.has(l.id) ? ", đã xong" : ""}`}
                    aria-pressed={l.id === selected.id}
                    onClick={() => setPicked(l.id)}
                    className={cn(
                      "flex w-10 items-end justify-center rounded-b-md border-2 border-foreground pb-2 text-xs font-semibold transition-[height]",
                      l.id === selected.id ? "h-28" : "h-22",
                      done.has(l.id)
                        ? "bg-foreground text-background"
                        : l.id === next?.id
                          ? "border-hand-right bg-hand-right text-hand-ink"
                          : "bg-card",
                    )}
                  >
                    {LESSONS.indexOf(l) + 1}
                  </button>
                ))}
              </div>
              <p className="border-t-2 border-foreground pt-1 text-xs text-muted-foreground">Cấp {lv}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3 rounded-md border bg-card px-5 py-4">
          <div className="min-w-0 flex-1 basis-72">
            <p className="font-semibold">
              Bài {LESSONS.indexOf(selected) + 1} · {selected.title}
            </p>
            <p className="text-sm text-muted-foreground">
              {LEVELS[selected.level].name} · {selected.minutes} phút · {selected.goal}
            </p>
          </div>
          <Link href={`/learn/${selected.id}/`} className="py-2 font-semibold text-hand-right underline underline-offset-4">
            Mở bài này
          </Link>
        </div>
      </section>

      {reviews.length > 0 ? (
        <section>
          <h2 className="mb-2 text-2xl font-bold">Ôn trước khi quên</h2>
          {reviews.map((r) => {
            const d = describe(r.id, history);
            return (
              <Link key={r.id} href={d.href} className="flex flex-wrap items-center gap-x-6 gap-y-1 border-b py-3 hover:bg-accent">
                <span className="min-w-0 flex-1 basis-60 font-semibold">{d.title}</span>
                <span className="w-32 text-sm text-muted-foreground">{r.days} ngày chưa ôn</span>
                <span className="flex gap-0.5" aria-hidden="true">
                  {Array.from({ length: 10 }, (_, i) => (
                    <span key={i} className={cn("h-4 w-2", i < Math.round(r.best / 10) ? "bg-foreground" : "bg-border")} />
                  ))}
                </span>
                <span className="w-12 text-right tabular-nums">{r.best}%</span>
              </Link>
            );
          })}
        </section>
      ) : null}

      <section>
        <h2 className="mb-2 text-2xl font-bold">Gợi ý cho bạn</h2>
        {tips.map((r) => (
          <Link key={r.id} href={r.href} className="block border-b py-3 hover:bg-accent">
            <p className="font-semibold">{r.title}</p>
            <p className="text-sm text-muted-foreground">{r.detail}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
