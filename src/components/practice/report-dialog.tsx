"use client";

import { useEffect, useState } from "react";
import { Star, RotateCcw, X } from "lucide-react";
import { Confetti } from "@/components/confetti";
import { useEffectsOn } from "@/components/fx-canvas";
import { TimingChart } from "@/components/practice/timing-chart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { FinishResult } from "@/lib/engine/practice-engine";
import type { CoachAction, Suggestion } from "@/lib/scoring/coach";
import { cn } from "@/lib/utils";

interface Props {
  result: FinishResult | null;
  suggestions: Suggestion[];
  onClose: () => void;
  onRetry: () => void;
  onApply: (a: CoachAction) => void;
  onNext?: () => void;
  /** lượt này vượt kỷ lục cũ */
  record?: boolean;
}

const TONE: Record<Suggestion["tone"], string> = {
  good: "border-good/50 bg-good/10",
  info: "border-border bg-muted/40",
  warn: "border-warn/60 bg-warn/10",
};

/** Đếm từ 0 lên điểm thật. */
function useCountUp(target: number, on: boolean) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!on) return;
    let raf = 0;
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / 900);
      setN(Math.round(target * (1 - (1 - p) ** 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, on]);
  return on ? n : target;
}

function Ring({ score: target, animate }: { score: number; animate: boolean }) {
  const score = useCountUp(target, animate);
  const r = 52;
  const c = 2 * Math.PI * r;
  const color = score >= 85 ? "var(--good)" : score >= 60 ? "var(--warn)" : "var(--bad)";
  return (
    <svg viewBox="0 0 120 120" className="size-32">
      <circle cx="60" cy="60" r={r} fill="none" stroke="var(--muted)" strokeWidth="10" />
      <circle
        cx="60"
        cy="60"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={`${(c * score) / 100} ${c}`}
        transform="rotate(-90 60 60)"
      />
      <text x="60" y="68" textAnchor="middle" className="fill-foreground text-3xl font-bold" style={{ fontSize: 30 }}>
        {score}
      </text>
    </svg>
  );
}

export function ReportDialog({ result, suggestions, onClose, onRetry, onApply, onNext, record }: Props) {
  const effects = useEffectsOn();
  const open = !!result && result.mode !== "watch";
  const rep = result?.report;
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-xl">
        {result ? (
          <>
            {record && effects ? <Confetti /> : null}
            {record ? <p className={cn("text-center text-xl font-extrabold text-good", effects && "fx-pop")}>🏆 Kỷ lục mới!</p> : null}
            <DialogHeader>
              <DialogTitle>{result.score >= 90 ? "Xuất sắc!" : result.score >= 75 ? "Làm tốt lắm!" : result.score >= 50 ? "Khá ổn, cố thêm chút nữa" : "Cứ từ từ, luyện thêm nhé"}</DialogTitle>
              <DialogDescription>
                {result.mode === "play" ? "Kết quả chấm điểm theo nhịp" : "Kết quả học từng nốt"} · {result.seconds}s
              </DialogDescription>
            </DialogHeader>

            <div className="flex items-center gap-5">
              <Ring score={result.score} animate={effects} />
              <div className="space-y-2">
                <div className="flex gap-1">
                  {[1, 2, 3].map((i) => (
                    <Star
                      key={i}
                      className={cn("size-7", i <= result.stars ? "fill-warn text-warn" : "text-muted-foreground/40", effects && i <= result.stars && "fx-pop")}
                      style={{ animationDelay: `${0.3 + i * 0.25}s` }}
                    />
                  ))}
                </div>
                {rep ? (
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                    <span className="text-muted-foreground">Chuẩn xác</span>
                    <b>{rep.perfect}</b>
                    <span className="text-muted-foreground">Tốt</span>
                    <b>{rep.good}</b>
                    <span className="text-muted-foreground">Tạm được</span>
                    <b>{rep.ok}</b>
                    <span className="text-muted-foreground">Sót nốt</span>
                    <b className={rep.miss ? "text-bad" : ""}>{rep.miss}</b>
                    <span className="text-muted-foreground">Nốt thừa</span>
                    <b className={rep.extras ? "text-bad" : ""}>{rep.extras}</b>
                  </div>
                ) : result.wait ? (
                  <div className="text-sm text-muted-foreground">
                    {result.wait.groups} cụm nốt · bấm sai <b className="text-foreground">{result.wait.wrong}</b> lần
                  </div>
                ) : null}
              </div>
            </div>

            {rep ? (
              <div className="grid grid-cols-3 gap-2 text-center text-sm">
                <div className="rounded-lg border p-2">
                  <div className="text-xs text-muted-foreground">Lệch nhịp TB</div>
                  <div className="font-semibold">
                    {rep.meanDeltaMs > 0 ? "+" : ""}
                    {rep.meanDeltaMs} ms
                  </div>
                </div>
                <div className="rounded-lg border p-2">
                  <div className="text-xs text-muted-foreground">Độ đều nhịp</div>
                  <div className="font-semibold">±{rep.stdDeltaMs} ms</div>
                </div>
                <div className="rounded-lg border p-2">
                  <div className="text-xs text-muted-foreground">Tay P / T</div>
                  <div className="font-semibold">
                    {rep.perHand.right.total ? `${rep.perHand.right.score}%` : "–"} /{" "}
                    {rep.perHand.left.total ? `${rep.perHand.left.score}%` : "–"}
                  </div>
                </div>
              </div>
            ) : null}

            {rep && rep.perMeasure.length > 1 ? (
              <div>
                <p className="mb-1 text-xs text-muted-foreground">Điểm theo ô nhịp</p>
                <div className="flex h-14 items-end gap-0.5">
                  {rep.perMeasure.map((m) => (
                    <div
                      key={m.measure}
                      title={`Ô ${m.measure + 1}: ${m.score}%`}
                      className="flex-1 rounded-t-sm"
                      style={{
                        height: `${Math.max(6, m.score)}%`,
                        background: m.score >= 85 ? "var(--good)" : m.score >= 60 ? "var(--warn)" : "var(--bad)",
                      }}
                    />
                  ))}
                </div>
              </div>
            ) : null}

            {result.hits ? <TimingChart hits={result.hits} /> : null}

            {suggestions.length > 0 ? (
              <div className="space-y-2">
                <p className="text-sm font-semibold">Gợi ý để tiến bộ</p>
                {suggestions.map((s) => (
                  <div key={s.id} className={cn("rounded-lg border p-3", TONE[s.tone])}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium">{s.title}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">{s.detail}</p>
                      </div>
                      {s.action ? (
                        <Button size="sm" variant="secondary" className="shrink-0" onClick={() => onApply(s.action!.action)}>
                          {s.action.label}
                        </Button>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            ) : null}

            <div className="flex flex-wrap justify-end gap-2 pt-1">
              <Button variant="ghost" onClick={onClose}>
                <X className="size-4" /> Đóng
              </Button>
              {onNext && result.score >= 70 ? <Button variant="secondary" onClick={onNext}>Bài tiếp theo</Button> : null}
              <Button onClick={onRetry}>
                <RotateCcw className="size-4" /> Chơi lại
              </Button>
            </div>
            {result.partial ? (
              <p className="text-right text-xs text-muted-foreground">Tập một phần: không tính kỷ lục. Chơi trọn bài với đủ hai tay để ghi nhận.</p>
            ) : result.score >= 70 ? (
              <Badge className="w-fit self-end">Đã hoàn thành bài này</Badge>
            ) : null}
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
