"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Circle, Delete, FilePlus2, GraduationCap, Play, Save, Square, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { FxCanvas, useEffectsOn, type FxHandle } from "@/components/fx-canvas";
import { PianoDock } from "@/components/piano/piano-dock";
import { useKeyboardView } from "@/components/piano/use-keyboard-view";
import { Segmented } from "@/components/segmented";
import { SheetMusic, type SheetHandle } from "@/components/sheet-music";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { click, unlockAudio } from "@/lib/audio/synth";
import { useHydrated, usePressedKeys } from "@/lib/hooks";
import { getImported, saveImported, slugify } from "@/lib/import";
import { pianoInput } from "@/lib/input/piano-input";
import { chordName } from "@/lib/music/chords";
import { pieceMeasureLen } from "@/lib/music/piece-utils";
import { clickUnit, keyNameVi, noteNameVi } from "@/lib/music/theory";
import type { Piece } from "@/lib/music/types";
import { useProgress } from "@/lib/store/progress";
import { useSettings } from "@/lib/store/settings";
import { newDraft, useStudio } from "@/lib/store/studio";
import { useWindows } from "@/lib/store/windows";
import { addStep, quantizeTake, removeLast, type HandChoice, type TakeEvent } from "@/lib/studio/compose";

const LO = 48;
const HI = 84;
const hue = (midi: number) => `oklch(0.7 0.19 ${((midi % 12) * 30 + 20) % 360})`;

const DURATIONS = [
  { value: "4", label: "Tròn" },
  { value: "2", label: "Trắng" },
  { value: "1", label: "Đen" },
  { value: "0.5", label: "Móc đơn" },
  { value: "0.25", label: "Móc kép" },
];
const TIME_SIGS = ["2/4", "3/4", "4/4", "6/8"];
const KEYS = [0, 1, 2, 3, -1, -2, -3];

type Phase = "idle" | "countin" | "recording" | "playing";

export function StudioView() {
  const ready = useHydrated();
  const router = useRouter();
  const wanted = useSearchParams().get("piece");
  const { draft, edit, load } = useStudio();
  const effects = useEffectsOn();
  const labels = useSettings((s) => s.noteLabels);
  const pressed = usePressedKeys();
  const kb = useKeyboardView({ lo: LO, hi: HI }, pressed);

  const [mode, setMode] = useState<"step" | "record">("step");
  const [dur, setDur] = useState("1");
  const [dotted, setDotted] = useState(false);
  const [grid, setGrid] = useState<"0.5" | "0.25">("0.5");
  const [phase, setPhase] = useState<Phase>("idle");

  const beats = Number(dur) * (dotted && dur !== "0.25" ? 1.5 : 1);
  const live = useRef({ mode, beats, phase, effects });
  useEffect(() => {
    live.current = { mode, beats, phase, effects };
  }, [mode, beats, phase, effects]);

  const fx = useRef<FxHandle>(null);
  const sheet = useRef<SheetHandle>(null);
  const take = useRef<{ events: TakeEvent[]; startMs: number }>({ events: [], startMs: 0 });
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const metronome = useRef<ReturnType<typeof setInterval>>(undefined);

  const halt = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    clearInterval(metronome.current);
    pianoInput.releaseAll();
  }, []);

  // mở bản đã lưu (/studio?piece=…)
  const opened = useRef<string | null>(null);
  useEffect(() => {
    if (!ready || !wanted || opened.current === wanted) return;
    opened.current = wanted;
    const current = useStudio.getState().draft;
    if (current.id === wanted) return;
    if (current.dirty && current.notes.length && !confirm("Bản nháp đang dở chưa lưu. Bỏ nó để mở bản này?")) return;
    void getImported(wanted).then((p) => {
      if (!p) return void toast.error("Không tìm thấy bản nhạc trong thư viện");
      load({
        ...newDraft(),
        id: p.id,
        title: p.title,
        bpm: p.bpm,
        timeSig: p.timeSig,
        fifths: p.fifths,
        notes: p.notes,
        end: p.notes.reduce((m, n) => Math.max(m, n.start + n.dur), 0),
      });
    });
  }, [ready, wanted, load]);

  useEffect(() => {
    const started = performance.now();
    let played = false;
    const step = new Set<number>();
    const off = pianoInput.subscribe((e) => {
      const { mode, beats, phase, effects } = live.current;
      if (e.type === "on") {
        played = true;
        if (effects) fx.current?.wave(e.midi, hue(e.midi), e.velocity);
      }
      // đang phát lại hoặc đang ở cửa sổ khác thì không ghi vào bản nhạc
      if (phase === "playing" || useWindows.getState().open) return;
      if (mode === "record") {
        if (phase === "idle") return;
        const lag = e.source === "midi" ? useSettings.getState().latencyMs : 0;
        take.current.events.push({ type: e.type, midi: e.midi, t: e.t - lag });
        return;
      }
      if (e.type === "on") step.add(e.midi);
      else if (step.size && pianoInput.down.size === 0) {
        const midis = [...step];
        step.clear();
        edit((d) => addStep(d, midis, beats, d.hand));
      }
    });
    return () => {
      off();
      halt();
      if (played) useProgress.getState().addSeconds(Math.round((performance.now() - started) / 1000));
    };
  }, [edit, halt]);

  const piece = useMemo<Piece>(
    () => ({ id: "studio-draft", title: "", level: 1, bpm: 90, source: "studio", notes: draft.notes, timeSig: draft.timeSig, fifths: draft.fifths }),
    [draft.notes, draft.timeSig, draft.fifths],
  );

  useEffect(() => {
    sheet.current?.setBeat(draft.end, true);
  }, [draft.end, piece]);

  const stopRecording = () => {
    const { events, startMs } = take.current;
    halt();
    setPhase("idle");
    const notes = quantizeTake(events, { bpm: draft.bpm, grid: Number(grid), startMs, stopMs: performance.now(), hand: draft.hand });
    if (!notes.length) return void toast("Chưa ghi được nốt nào");
    edit((d) => {
      // đoạn mới bắt đầu ở đầu ô nhịp kế tiếp
      const len = pieceMeasureLen(d);
      const base = Math.ceil(d.end / len - 1e-6) * len;
      const added = notes.map((n) => ({ ...n, start: n.start + base }));
      return { notes: [...d.notes, ...added], end: added.reduce((m, n) => Math.max(m, n.start + n.dur), base) };
    });
  };

  const record = async () => {
    await unlockAudio();
    halt();
    const beatMs = 60000 / draft.bpm;
    const len = pieceMeasureLen(draft);
    const unit = clickUnit(draft.timeSig);
    const first = performance.now() + 200;
    const startMs = first + len * beatMs;
    take.current = { events: [], startMs };
    let n = 0;
    const tick = () => {
      while (first + n * unit * beatMs < performance.now() + 300) {
        const beat = n * unit;
        click(first + beat * beatMs, Math.abs(beat % len) < 1e-6, useSettings.getState().metronomeVolume);
        n++;
      }
    };
    tick();
    metronome.current = setInterval(tick, 100);
    setPhase("countin");
    timers.current.push(setTimeout(() => setPhase("recording"), startMs - performance.now()));
  };

  const stopPlayback = () => {
    halt();
    setPhase("idle");
  };

  const play = async () => {
    await unlockAudio();
    halt();
    live.current.phase = "playing";
    setPhase("playing");
    const beatMs = 60000 / draft.bpm;
    for (const n of draft.notes) {
      timers.current.push(
        setTimeout(() => pianoInput.noteOn(n.midi, 90, "screen"), n.start * beatMs),
        // nhả sớm một chút để nốt lặp lại nghe tách nhau
        setTimeout(() => pianoInput.noteOff(n.midi, "screen"), (n.start + n.dur) * beatMs - 30),
      );
    }
    timers.current.push(setTimeout(stopPlayback, draft.end * beatMs + 400));
  };

  const save = async () => {
    const title = draft.title.trim() || "Bản nhạc mới";
    const id = draft.id ?? `${slugify(title)}-${crypto.randomUUID().slice(0, 5)}`;
    try {
      await saveImported({ ...piece, id, title, bpm: draft.bpm });
    } catch {
      return void toast.error("Không lưu được. Trình duyệt có thể đang chặn lưu trữ.");
    }
    load({ ...draft, id, title, dirty: false });
    toast.success(`Đã lưu “${title}” vào thư viện`);
  };

  const fresh = () => {
    if (draft.dirty && draft.notes.length && !confirm("Bỏ bản nháp chưa lưu?")) return;
    load(newDraft());
    opened.current = null;
    router.replace("/studio");
  };

  const recording = phase === "countin" || phase === "recording";
  const busy = phase !== "idle";
  const held = [...pressed].sort((a, b) => a - b);
  const chord = chordName(held);

  return (
    <div data-focus-root className="mx-auto max-w-5xl space-y-2 p-4 md:px-6">
      <header data-focus-hide className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto text-2xl font-bold">Studio sáng tác</h1>
        <Button variant="ghost" onClick={fresh} disabled={busy}>
          <FilePlus2 className="size-4" /> Bản mới
        </Button>
        {phase === "playing" ? (
          <Button variant="secondary" onClick={stopPlayback}>
            <Square className="size-4" /> Dừng
          </Button>
        ) : (
          <Button variant="secondary" onClick={play} disabled={busy || !draft.notes.length}>
            <Play className="size-4" /> Nghe lại
          </Button>
        )}
        <Button onClick={save} disabled={busy || !draft.notes.length}>
          <Save className="size-4" /> {draft.id ? "Lưu thay đổi" : "Lưu vào thư viện"}
        </Button>
        {draft.id && !draft.dirty ? (
          <Button asChild variant="outline">
            <Link href={`/practice?piece=${encodeURIComponent(draft.id)}`}>
              <GraduationCap className="size-4" /> Luyện
            </Link>
          </Button>
        ) : null}
      </header>

      <div data-focus-hide className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <Input aria-label="Tên bản nhạc" className="w-56" value={draft.title} onChange={(e) => edit({ title: e.target.value })} />
        <label className="flex items-center gap-1.5">
          Tempo
          <Input
            type="number"
            min={30}
            max={240}
            className="w-20"
            disabled={busy}
            value={draft.bpm}
            onChange={(e) => edit({ bpm: Number(e.target.value) })}
            onBlur={() => edit({ bpm: Math.min(240, Math.max(30, draft.bpm || 90)) })}
          />
        </label>
        <label className="flex items-center gap-1.5">
          Nhịp
          <select
            className="rounded-md border bg-background px-2 py-1.5"
            disabled={busy}
            value={draft.timeSig.join("/")}
            onChange={(e) => edit({ timeSig: e.target.value.split("/").map(Number) as [number, number] })}
          >
            {TIME_SIGS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-1.5">
          Giọng
          <select className="rounded-md border bg-background px-2 py-1.5" value={draft.fifths} onChange={(e) => edit({ fifths: Number(e.target.value) })}>
            {KEYS.map((k) => (
              <option key={k} value={k}>
                {keyNameVi(k)}
              </option>
            ))}
          </select>
        </label>
        <Segmented<HandChoice>
          size="sm"
          value={draft.hand}
          onChange={(v) => edit({ hand: v })}
          options={[
            { value: "auto", label: "Tự chia tay" },
            { value: "right", label: "Tay phải" },
            { value: "left", label: "Tay trái" },
          ]}
        />
      </div>

      <div data-focus-hide className="flex flex-wrap items-center gap-2">
        <Segmented
          value={mode}
          onChange={(v) => !busy && setMode(v)}
          options={[
            { value: "step", label: "Gõ nốt" },
            { value: "record", label: "Ghi theo nhịp" },
          ]}
        />
        {mode === "step" ? (
          <>
            <Segmented size="sm" value={dur} onChange={setDur} options={DURATIONS} className="flex-wrap" />
            <Button size="sm" variant={dotted ? "default" : "outline"} aria-pressed={dotted} disabled={dur === "0.25"} onClick={() => setDotted((d) => !d)}>
              Chấm dôi
            </Button>
            <Button size="sm" variant="outline" disabled={busy} onClick={() => edit((d) => addStep(d, [], beats, d.hand))}>
              Dấu lặng
            </Button>
          </>
        ) : (
          <>
            <Segmented
              size="sm"
              value={grid}
              onChange={setGrid}
              options={[
                { value: "0.5", label: "Lưới 1/8" },
                { value: "0.25", label: "Lưới 1/16" },
              ]}
            />
            {recording ? (
              <Button size="sm" variant="destructive" onClick={stopRecording}>
                <Square className="size-4" /> Dừng ghi
              </Button>
            ) : (
              <Button size="sm" variant="secondary" disabled={busy} onClick={record}>
                <Circle className="size-4 fill-bad text-bad" /> Ghi
              </Button>
            )}
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {phase === "countin" ? "Đếm vào một ô nhịp…" : phase === "recording" ? "Đang ghi, hãy đàn!" : ""}
            </p>
          </>
        )}
        <Button size="sm" variant="ghost" className="ml-auto" disabled={busy || draft.end === 0} onClick={() => edit(removeLast)}>
          <Delete className="size-4" /> Xoá nốt cuối
        </Button>
        <Button
          size="sm"
          variant="ghost"
          disabled={busy || draft.end === 0}
          onClick={() => confirm("Xoá hết nốt trong bản nhạc?") && edit({ notes: [], end: 0 })}
        >
          <Trash2 className="size-4" /> Xoá hết
        </Button>
      </div>

      <div data-focus-sheet className="rounded-xl border bg-card p-2">
        <SheetMusic ref={sheet} piece={piece} className="h-48" />
      </div>
      <p data-focus-hide className="text-xs text-muted-foreground">
        Giữ nhiều phím để tạo hợp âm. Mỗi tay một bè: nốt ngân chồng lên nốt sau hoặc vắt qua vạch nhịp được vẽ ngắn lại.
      </p>

      <div data-focus-hide className="relative h-16 overflow-hidden rounded-xl border bg-bed text-white">
        <p className="absolute inset-x-0 top-3 text-center text-2xl font-extrabold">
          {chord ?? held.map((m) => noteNameVi(m, draft.fifths)).join(" · ")}
        </p>
        <FxCanvas ref={fx} lo={kb.lo} hi={kb.hi} held={() => (effects ? [...pianoInput.down.keys()].map((m) => [m, hue(m)] as [number, string]) : [])} />
      </div>
      <PianoDock
        view={kb}
        height={120}
        labels={labels}
        pressed={pressed}
        focusActions={
          recording ? (
            <Button size="sm" variant="destructive" className="h-8" onClick={stopRecording}>
              <Square className="size-4" /> Dừng ghi
            </Button>
          ) : phase === "playing" ? (
            <Button size="sm" variant="secondary" className="h-8" onClick={stopPlayback}>
              <Square className="size-4" /> Dừng
            </Button>
          ) : (
            <>
              {mode === "record" ? (
                <Button size="sm" variant="secondary" className="h-8" onClick={record}>
                  <Circle className="size-4 fill-bad text-bad" /> Ghi
                </Button>
              ) : null}
              <Button size="sm" variant="secondary" className="h-8" onClick={play} disabled={!draft.notes.length}>
                <Play className="size-4" /> Nghe lại
              </Button>
            </>
          )
        }
      />
    </div>
  );
}
