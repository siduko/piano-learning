"use client";

import Link from "next/link";
import { ArrowRight, Clock, Flame, Library, Music, Target, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { LESSONS, lessonProgress } from "@/lib/curriculum";
import { useHydrated } from "@/lib/hooks";
import { useMidi } from "@/lib/input/midi";
import { nextLesson, recommend } from "@/lib/recommend";
import { dayKey, streakDays, useProgress } from "@/lib/store/progress";
import { cn } from "@/lib/utils";

export default function HomePage() {
  const ready = useHydrated();
  const { pieces, lessonsDone, history, daily } = useProgress();
  const connected = useMidi((s) => s.inputs.length > 0);

  const completed = LESSONS.filter((l) => lessonProgress(l, pieces, lessonsDone).complete).length;
  const next = nextLesson(pieces, lessonsDone);
  const recs = recommend(pieces, lessonsDone, history, connected);
  const today = Math.round((daily[dayKey()] ?? 0) / 60);
  const recent = history.slice(-10);
  const avg = recent.length ? Math.round(recent.reduce((a, b) => a + b.score, 0) / recent.length) : null;

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
      <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/60 p-6 text-primary-foreground md:p-8">
        <p className="text-sm opacity-80">Học piano trực quan · thực hành là chính</p>
        <h1 className="mt-1 text-3xl font-bold md:text-4xl">Từ nốt đầu tiên đến đọc mọi bản nhạc</h1>
        <p className="mt-2 max-w-2xl text-sm opacity-90">
          Nhìn nốt rơi xuống phím, chơi trên Yamaha P-45 (hoặc bàn phím màn hình), nhận điểm và gợi ý cải thiện ngay sau mỗi lần chơi.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button asChild variant="secondary" size="lg">
            <Link href={next ? `/learn/${next.id}/` : "/library"}>
              {next ? "Tiếp tục học" : "Chọn bản nhạc"} <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button asChild variant="ghost" size="lg" className="text-primary-foreground hover:bg-white/15 hover:text-primary-foreground">
            <Link href="/reading">Đọc nhạc nhanh</Link>
          </Button>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat icon={<Flame className="size-5 text-orange-500" />} label="Chuỗi ngày" value={ready ? `${streakDays(daily)}` : "–"} />
        <Stat icon={<Clock className="size-5 text-sky-500" />} label="Hôm nay (phút)" value={ready ? `${today}` : "–"} />
        <Stat icon={<Trophy className="size-5 text-amber-500" />} label="Điểm TB gần đây" value={avg === null ? "–" : `${avg}%`} />
        <Stat icon={<Target className="size-5 text-emerald-500" />} label="Bài học xong" value={`${completed}/${LESSONS.length}`} />
      </section>

      <div className="grid gap-6 md:grid-cols-[1.3fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Gợi ý cho bạn</CardTitle>
            <CardDescription>Dựa trên lịch sử luyện tập và điểm số gần đây</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {recs.map((r) => (
              <Link
                key={r.id}
                href={r.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-accent",
                  r.tone === "warn" && "border-warn/50 bg-warn/5",
                  r.tone === "good" && "border-good/50 bg-good/5",
                )}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{r.title}</p>
                  <p className="text-xs text-muted-foreground">{r.detail}</p>
                </div>
                <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Lộ trình</CardTitle>
            <CardDescription>
              {completed}/{LESSONS.length} bài học hoàn thành
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Progress value={(completed / LESSONS.length) * 100} />
            {[1, 2, 3, 4, 5, 6].map((lv) => {
              const ls = LESSONS.filter((l) => l.level === lv);
              const done = ls.filter((l) => lessonProgress(l, pieces, lessonsDone).complete).length;
              return (
                <div key={lv} className="flex items-center justify-between text-sm">
                  <span>Cấp {lv}</span>
                  <Badge variant={done === ls.length ? "default" : "secondary"}>
                    {done}/{ls.length}
                  </Badge>
                </div>
              );
            })}
            <div className="flex gap-2 pt-2">
              <Button asChild variant="outline" size="sm" className="flex-1">
                <Link href="/learn">
                  <Music className="size-4" /> Xem lộ trình
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="flex-1">
                <Link href="/library">
                  <Library className="size-4" /> Thư viện
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <Card className="gap-1 py-4">
      <CardContent className="flex items-center gap-3">
        {icon}
        <div>
          <p className="text-2xl font-bold leading-none">{value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}
