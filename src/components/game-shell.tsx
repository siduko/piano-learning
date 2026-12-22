"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PianoKeyboard, type FlashKind, type KeyMark } from "@/components/piano-keyboard";
import { unlockAudio } from "@/lib/audio/synth";
import { useNarrowScreen, usePressedKeys } from "@/lib/hooks";
import { pianoInput } from "@/lib/input/piano-input";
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
  const narrow = useNarrowScreen();
  return (
    <div className="mx-auto max-w-5xl space-y-3 p-4 md:p-8">
      <header className="flex items-center gap-2">
        <Link href="/games" aria-label="Về trang trò chơi" className="rounded p-1 hover:bg-accent">
          <ArrowLeft className="size-5" />
        </Link>
        <h1 className="text-2xl font-bold">{title}</h1>
      </header>
      {children}
      <div onPointerDown={() => void unlockAudio()}>
        <PianoKeyboard
          lo={narrow ? Math.max(lo, hi - 24) : lo}
          hi={hi}
          height={160}
          labels={labels}
          pressed={pressed}
          marks={marks}
          flashes={flashes}
          onDown={(m) => pianoInput.noteOn(m, 90, "screen")}
          onUp={(m) => pianoInput.noteOff(m, "screen")}
        />
      </div>
    </div>
  );
}
