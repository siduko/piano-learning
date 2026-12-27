"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight, Map as MapIcon, Maximize, Minimize, SlidersHorizontal } from "lucide-react";
import { PianoKeyboard } from "@/components/piano-keyboard";
import { KeyMap } from "@/components/piano/key-map";
import type { KeyboardView } from "@/components/piano/use-keyboard-view";
import { Segmented } from "@/components/segmented";
import { Button } from "@/components/ui/button";
import { unlockAudio } from "@/lib/audio/synth";
import { pianoInput, type Pedal } from "@/lib/input/piano-input";
import type { KeyZoom } from "@/lib/music/keyboard-layout";
import { useFocus } from "@/lib/store/focus";
import { useSettings } from "@/lib/store/settings";
import { useWindows } from "@/lib/store/windows";
import { cn } from "@/lib/utils";

const ZOOMS: { value: KeyZoom; label: string }[] = [
  { value: "auto", label: "Tự động" },
  { value: "fit", label: "Vừa bài" },
  { value: "full", label: "Đủ 88 phím" },
  { value: 4, label: "4 quãng tám" },
  { value: 3, label: "3 quãng tám" },
  { value: 2, label: "2 quãng tám" },
  { value: 1, label: "1 quãng tám" },
];

const PEDALS: { id: Pedal; label: string }[] = [
  { id: "soft", label: "Giảm" },
  { id: "sostenuto", label: "Giữ" },
  { id: "damper", label: "Vang" },
];

const subscribePedals = (cb: () => void) => pianoInput.onPedal(cb);
const readPedals = () => pianoInput.pedals;

type Props = Omit<React.ComponentProps<typeof PianoKeyboard>, "lo" | "hi" | "onDown" | "onUp"> & {
  view: KeyboardView;
  /** nút riêng của màn hình, chỉ hiện trong chế độ tập trung */
  focusActions?: React.ReactNode;
};

/** Bàn phím kèm thanh công cụ: lướt, thu phóng, pedal, tiếng đàn, tập trung. */
export function PianoDock({ view, focusActions, height = 150, className, ...keyboard }: Props) {
  const zoom = useSettings((s) => s.keyZoom);
  const setSettings = useSettings((s) => s.set);
  const keyMap = useSettings((s) => s.keyMap);
  const show = useWindows((s) => s.show);
  const focus = useFocus((s) => s.mode);
  const setFocus = useFocus((s) => s.set);
  const pedals = useSyncExternalStore(subscribePedals, readPedals, readPedals);
  const win = view.window;
  const { setWidth } = view;
  const [el, setEl] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, [el, setWidth]);

  // rời màn hình có đàn thì thoát tập trung; chờ một nhịp vì đàn có thể chỉ dựng lại
  useEffect(
    () => () => {
      setTimeout(() => {
        if (!document.querySelector("[data-piano-dock]")) useFocus.getState().set("off");
      }, 0);
    },
    [],
  );

  return (
    <div
      data-focus-keys
      data-piano-dock
      ref={setEl}
      className={cn("flex w-full min-w-0 flex-col gap-1", className)}
      onPointerDown={() => void unlockAudio()}
    >
      {keyMap ? <KeyMap lo={view.lo} hi={view.hi} marks={keyboard.marks} pressed={keyboard.pressed} blank={keyboard.labels === "blank"} /> : null}
      <PianoKeyboard
        {...keyboard}
        lo={view.lo}
        hi={view.hi}
        height={focus === "off" ? height : focus === "keys" ? "min(75dvh, 30rem)" : "max(9rem, 34dvh)"}
        onDown={(m) => pianoInput.noteOn(m, 90, "screen")}
        onUp={(m) => pianoInput.noteOff(m, "screen")}
      />
      <div className="flex flex-wrap items-center gap-1 text-xs">
        {win ? (
          <div className="flex min-w-40 flex-1 items-center gap-1">
            <Button variant="outline" size="icon" className="size-8" aria-label="Lướt phím xuống thấp" onClick={() => win.pan(win.start - 7)}>
              <ChevronLeft className="size-4" />
            </Button>
            <input
              type="range"
              aria-label="Vị trí trên bàn phím"
              className="min-w-0 flex-1 accent-foreground"
              min={0}
              max={win.total - win.count}
              value={win.start}
              onChange={(e) => win.pan(Number(e.target.value))}
            />
            <Button variant="outline" size="icon" className="size-8" aria-label="Lướt phím lên cao" onClick={() => win.pan(win.start + 7)}>
              <ChevronRight className="size-4" />
            </Button>
          </div>
        ) : null}
        <div className="ml-auto flex flex-wrap items-center justify-end gap-1">
          {focus !== "off" ? focusActions : null}
          <select
            aria-label="Thu phóng bàn phím"
            className="h-8 w-24 rounded-md border bg-background px-1 sm:w-32"
            value={String(zoom)}
            onChange={(e) => setSettings({ keyZoom: ZOOMS.find((z) => String(z.value) === e.target.value)!.value })}
          >
            {ZOOMS.map((z) => (
              <option key={z.value} value={z.value}>
                {z.label}
              </option>
            ))}
          </select>
          <Button
            variant={keyMap ? "secondary" : "outline"}
            size="sm"
            className="h-8 gap-1 px-2 text-xs"
            aria-pressed={keyMap}
            aria-label="Bản đồ 88 phím"
            onClick={() => setSettings({ keyMap: !keyMap })}
          >
            <MapIcon className="size-4" /> <span className="hidden sm:inline">88 phím</span>
          </Button>
          <div className="flex" role="group" aria-label="Pedal">
            {PEDALS.map((p) => (
              <Button
                key={p.id}
                size="sm"
                variant={pedals[p.id] ? "default" : "outline"}
                aria-pressed={pedals[p.id]}
                className="h-8 rounded-none px-2 text-xs first:rounded-l-md last:rounded-r-md"
                onClick={() => pianoInput.setPedal(p.id, !pedals[p.id])}
              >
                {p.label}
              </Button>
            ))}
          </div>
          <Button variant="outline" size="sm" className="h-8 gap-1 px-2 text-xs" onClick={() => show("piano")} aria-label="Âm thanh đàn">
            <SlidersHorizontal className="size-4" /> <span className="hidden sm:inline">Âm thanh đàn</span>
          </Button>
          {focus === "off" ? (
            <Button variant="outline" size="sm" className="h-8 gap-1 px-2 text-xs" onClick={() => setFocus("sheet")} aria-label="Tập trung">
              <Maximize className="size-4" /> <span className="hidden sm:inline">Tập trung</span>
            </Button>
          ) : (
            <>
              <Segmented
                size="sm"
                value={focus}
                onChange={setFocus}
                options={[
                  { value: "sheet", label: "Nhạc + phím" },
                  { value: "keys", label: "Chỉ phím" },
                ]}
              />
              <Button variant="secondary" size="sm" className="h-8 gap-1 px-2 text-xs" onClick={() => setFocus("off")} aria-label="Thoát tập trung">
                <Minimize className="size-4" /> <span className="hidden sm:inline">Thoát</span>
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
