"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { FlashKind, KeyMark } from "@/components/piano-keyboard";
import { PianoDock } from "@/components/piano/piano-dock";
import { useKeyboardView } from "@/components/piano/use-keyboard-view";
import { usePressedKeys } from "@/lib/hooks";
import { useSettings } from "@/lib/store/settings";

interface Props {
  title: string;
  children: React.ReactNode;
  lo: number;
  hi: number;
  marks?: Map<number, KeyMark>;
  flashes?: Map<number, FlashKind>;
}

/** Khung chung của trò chơi: tiêu đề, sân chơi và bàn phím ở dưới. */
export function GameShell({ title, children, lo, hi, marks, flashes }: Props) {
  const pressed = usePressedKeys();
  const labels = useSettings((s) => s.noteLabels);
  const kb = useKeyboardView({ lo, hi }, marks?.size ? marks.keys() : pressed);
  return (
    <div data-focus-root className="mx-auto max-w-5xl space-y-3 p-4 md:p-8">
      <header data-focus-hide className="flex items-center gap-2">
        <Link href="/games" aria-label="Về trang trò chơi" className="rounded p-1 hover:bg-accent">
          <ArrowLeft className="size-5" />
        </Link>
        <h1 className="text-2xl font-bold">{title}</h1>
      </header>
      <div data-focus-sheet className="space-y-3">
        {children}
      </div>
      <PianoDock view={kb} height={160} labels={labels} pressed={pressed} marks={marks} flashes={flashes} />
    </div>
  );
}
