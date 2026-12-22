"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { PIECE_BY_ID } from "@/lib/music/pieces";
import { skillScores } from "@/lib/recommend";
import { dayKey, streakDays, useProgress } from "@/lib/store/progress";

export default function ProgressPage() {
  const { history, pieces, daily } = useProgress();
  const skills = skillScores(history);
  const last = history.slice(-30);

  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    return { k: dayKey(d), min: Math.round((daily[dayKey(d)] ?? 0) / 60), label: `${d.getDate()}/${d.getMonth() + 1}` };
  });
  const maxMin = Math.max(5, ...days.map((d) => d.min));

  const w = 600;
  const h = 160;
  const pts = last.map((a, i) => [last.length === 1 ? w / 2 : (i / (last.length - 1)) * (w - 20) + 10, h - 10 - (a.score / 100) * (h - 20)] as const);

  const pieceRows = Object.entries(pieces)
    .filter(([id]) => !id.startsWith("drill:"))
    .sort((a, b) => b[1].last - a[1].last)
    .slice(0, 12);

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-8">
      <header>
        <h1 className="text-3xl font-bold">Tiến độ</h1>
        <p className="text-muted-foreground">
          Chuỗi {streakDays(daily)} ngày · {history.length} lượt luyện gần đây
        </p>
      </header>

      {history.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            Chưa có dữ liệu. Hãy chơi một bài ở chế độ “Chấm điểm” hoặc làm bài kiểm tra trong lộ trình.
            <div className="mt-4">
              <Button asChild>
                <Link href="/learn">Bắt đầu học</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Điểm 30 lượt gần nhất</CardTitle>
            </CardHeader>
            <CardContent>
              <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label="Biểu đồ điểm số">
                {[0, 50, 100].map((v) => (
                  <g key={v}>
                    <line x1="0" x2={w} y1={h - 10 - (v / 100) * (h - 20)} y2={h - 10 - (v / 100) * (h - 20)} stroke="currentColor" opacity="0.1" />
                    <text x="2" y={h - 12 - (v / 100) * (h - 20)} fontSize="9" fill="currentColor" opacity="0.5">
                      {v}
                    </text>
                  </g>
                ))}
                <polyline fill="none" stroke="var(--primary)" strokeWidth="2.5" points={pts.map((p) => p.join(",")).join(" ")} />
                {pts.map((p, i) => (
                  <circle key={i} cx={p[0]} cy={p[1]} r="3.5" fill="var(--primary)">
                    <title>{`${last[i].title}: ${last[i].score}%`}</title>
                  </circle>
                ))}
              </svg>
            </CardContent>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Kỹ năng</CardTitle>
                <CardDescription>Điểm trung bình theo nhóm kỹ năng (gần đây nặng hơn)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {skills.map((s) => (
                  <div key={s.key} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>{s.label}</span>
                      <span className="text-muted-foreground">{s.score === null ? "chưa có" : `${s.score}%`}</span>
                    </div>
                    <Progress value={s.score ?? 0} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Thời gian luyện (phút/ngày)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex h-40 items-end gap-1">
                  {days.map((d) => (
                    <div key={d.k} className="flex flex-1 flex-col items-center gap-1" title={`${d.label}: ${d.min} phút`}>
                      <div className="w-full rounded-t bg-primary/80" style={{ height: `${(d.min / maxMin) * 100}%`, minHeight: d.min ? 3 : 1 }} />
                      <span className="text-[9px] text-muted-foreground">{d.label.split("/")[0]}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Bản nhạc gần đây</CardTitle>
            </CardHeader>
            <CardContent className="divide-y">
              {pieceRows.map(([id, s]) => (
                <Link key={id} href={`/practice?piece=${encodeURIComponent(id)}&mode=play`} className="flex items-center gap-3 py-2 hover:bg-accent/40">
                  <span className="flex-1 truncate">{PIECE_BY_ID[id]?.title ?? id}</span>
                  <span className="text-xs text-muted-foreground">{s.plays} lượt</span>
                  <span className="text-warn">{"★".repeat(s.stars)}{"☆".repeat(3 - s.stars)}</span>
                  <span className="w-12 text-right font-medium">{s.best}%</span>
                </Link>
              ))}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
