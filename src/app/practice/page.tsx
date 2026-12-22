"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { PracticeLoader } from "@/components/practice/practice-view";
import type { Mode } from "@/lib/engine/practice-engine";

function Inner() {
  const q = useSearchParams();
  const piece = q.get("piece") ?? "";
  const mode = q.get("mode") as Mode | null;
  const lesson = q.get("lesson") ?? undefined;
  if (!piece) return <div className="grid h-dvh place-items-center text-muted-foreground">Chưa chọn bản nhạc.</div>;
  return <PracticeLoader pieceId={piece} mode={mode && ["watch", "wait", "play"].includes(mode) ? mode : undefined} lesson={lesson} />;
}

export default function PracticePage() {
  return (
    <Suspense fallback={<div className="grid h-dvh place-items-center text-muted-foreground">Đang tải…</div>}>
      <Inner />
    </Suspense>
  );
}
