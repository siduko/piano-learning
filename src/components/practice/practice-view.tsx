"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Eye, Footprints, Gauge, Play, Repeat, Square, Timer, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { FallingNotes, type FallingHandle } from "@/components/falling-notes";
import { MidiChip } from "@/components/app-shell";
import { FxCanvas, useEffectsOn, type FxHandle } from "@/components/fx-canvas";
import { ComboHud } from "@/components/practice/combo-hud";
import type { FlashKind, KeyMark } from "@/components/piano-keyboard";
import { PianoDock } from "@/components/piano/piano-dock";
import { useKeyboardView } from "@/components/piano/use-keyboard-view";
import { Segmented } from "@/components/segmented";
import { SheetMusic, type SheetHandle } from "@/components/sheet-music";
import { MeasureStrip } from "@/components/practice/measure-strip";
import { ReportDialog } from "@/components/practice/report-dialog";
import { blip, setBackgroundAudio, unlockAudio } from "@/lib/audio/synth";
import { startTicker } from "@/lib/engine/ticker";
import {
  HIDDEN_LOOKAHEAD_MS,
  PracticeEngine,
  type EngineConfig,
  type FinishResult,
  type Mode,
  type Status,
} from "@/lib/engine/practice-engine";
import { useHydrated, usePressedKeys } from "@/lib/hooks";
import { pianoInput } from "@/lib/input/piano-input";
import { autoRange } from "@/lib/music/keyboard-layout";
import { measureCount, measureOf, pieceRange, type HandSel } from "@/lib/music/piece-utils";
import { keyNameVi } from "@/lib/music/theory";
import type { Piece } from "@/lib/music/types";
import { LESSONS, nextLessonAfter } from "@/lib/curriculum";
import { loadPiece } from "@/lib/piece-source";
import { coach, type CoachAction } from "@/lib/scoring/coach";
import { hitsUntil } from "@/lib/insights";
import { comboStep, NO_COMBO } from "@/lib/scoring/combo";
import { useInsights } from "@/lib/store/insights";
import { useProgress } from "@/lib/store/progress";
import { useSettings } from "@/lib/store/settings";
import { cn } from "@/lib/utils";

type View = "both" | "sheet" | "falling";

export function PracticeLoader({ pieceId, mode, lesson }: { pieceId: string; mode?: Mode; lesson?: string }) {
  const [piece, setPiece] = useState<Piece | null | undefined>(undefined);
  const ready = useHydrated();
  useEffect(() => {
    let alive = true;
    loadPiece(pieceId).then((p) => alive && setPiece(p));
    return () => {
      alive = false;
    };
  }, [pieceId]);

  if (piece === undefined || !ready) {
    return <div className="grid h-dvh place-items-center text-muted-foreground">Đang tải bản nhạc…</div>;
  }
  if (piece === null) {
    return (
      <div className="grid h-dvh place-items-center">
        <div className="space-y-3 text-center">
          <p className="text-lg font-medium">Không tìm thấy bản nhạc “{pieceId}”</p>
          <Button asChild>
            <Link href="/library">Về thư viện</Link>
          </Button>
        </div>
      </div>
    );
  }
  return <Stage key={piece.id} piece={piece} initialMode={mode} lesson={lesson} />;
}

function Stage({ piece, initialMode, lesson }: { piece: Piece; initialMode?: Mode; lesson?: string }) {
  const router = useRouter();
  const settings = useSettings();
  const addAttempt = useProgress((s) => s.addAttempt);
  const stat = useProgress((s) => s.pieces[piece.id]);
  const pressed = usePressedKeys();
  const effects = useEffectsOn();
  const heat = useInsights((s) => s.heat[piece.id]);
  const ghostRun = useInsights((s) => s.ghosts[piece.id]);
  const addHeat = useInsights((s) => s.addHeat);
  const offerGhost = useInsights((s) => s.offerGhost);
  const [combo, setCombo] = useState(NO_COMBO);
  const [record, setRecord] = useState(false);
  const [race, setRace] = useState({ me: 0, ghost: 0 });
  const fxRef = useRef<FxHandle>(null);
  const myHits = useRef(0);

  const hasRight = piece.notes.some((n) => n.hand === "right");
  const hasLeft = piece.notes.some((n) => n.hand === "left");
  const total = measureCount(piece);

  const [mode, setMode] = useState<Mode>(initialMode ?? (stat?.best ? "play" : "wait"));
  const [hands, setHands] = useState<HandSel>("both");
  const [tempo, setTempo] = useState(stat?.bestTempo && stat.bestTempo < 100 ? stat.bestTempo : piece.level >= 3 && !stat ? 70 : 100);
  const [metronome, setMetronome] = useState(true);
  const [loop, setLoop] = useState<{ from: number; to: number } | null>(null);
  const [repeat, setRepeat] = useState(false);
  const [view, setView] = useState<View>("both");
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<FinishResult | null>(null);
  const [counts, setCounts] = useState({ perfect: 0, good: 0, ok: 0, miss: 0, extra: 0 });
  const [countdown, setCountdown] = useState(0);
  // kết quả lượt gần nhất, giữ lại sau khi đóng hộp kết quả
  const [measureScores, setMeasureScores] = useState<Map<number, number>>(new Map());
  const [wrongBars, setWrongBars] = useState<Set<number>>(new Set());
  const [keyView, setKeyView] = useState<{ marks: Map<number, KeyMark>; flashes: Map<number, FlashKind> }>({
    marks: new Map(),
    flashes: new Map(),
  });

  const cfg: EngineConfig = useMemo(
    () => ({
      piece,
      mode,
      hands,
      tempoPct: tempo,
      metronome,
      loop,
      repeat,
      latencyMs: settings.latencyMs,
      metronomeVol: settings.metronomeVolume,
      midiOutId: settings.midiOutId,
      demoToPiano: settings.demoToPiano,
    }),
    [piece, mode, hands, tempo, metronome, loop, repeat, settings.latencyMs, settings.metronomeVolume, settings.midiOutId, settings.demoToPiano],
  );

  const [engine] = useState(() => new PracticeEngine(cfg));
  // bóng ma chỉ so kè được ở lượt trọn bài
  const ghost = settings.ghost && mode === "play" && hands === "both" && !loop ? ghostRun : undefined;

  // đồng bộ cấu hình xuống engine (dừng nếu đang chạy)
  useEffect(() => {
    if (engine.status === "running" || engine.status === "countin") engine.stop();
    engine.configure(cfg);
  }, [cfg, engine]);

  // callback luôn mới nhất (engine giữ tham chiếu tới object này)
  useEffect(() => {
    engine.setHandlers({
      onStatus: setStatus,
      onJudge: (e) => {
        if (e.kind === "extra" && engine.isWait) {
          const bar = measureOf(piece, engine.getBeat());
          setWrongBars((s) => new Set(s).add(bar));
        }
        setCombo((c) => comboStep(c, e));
        if (e.kind === "hit") {
          myHits.current++;
          if (effects) fxRef.current?.burst(e.midi, `--hand-${e.hand}`);
        }
        setCounts((c) => {
          const k = e.kind === "hit" ? e.grade : e.kind;
          return { ...c, [k]: c[k] + 1 };
        });
      },
      onFinish: (r) => {
        setResult(r);
        if (r.report) setMeasureScores(new Map(r.report.perMeasure.map((m) => [m.measure, m.score])));
        if (r.mode === "watch") return;
        blip("done");
        setRecord(!r.partial && !!stat?.best && r.score > stat.best);
        if (r.report) addHeat(piece.id, r.report.perMeasure);
        if (r.mode === "play" && !r.partial && r.hits?.length) {
          offerGhost(piece.id, { score: r.score, tempoPct: tempo, hits: r.hits.map((h) => h.beat), presses: r.presses ?? [] });
        }
        addAttempt({
          pieceId: piece.id,
          title: piece.title,
          at: Date.now(),
          mode: r.mode,
          score: r.score,
          tempoPct: tempo,
          tags: piece.tags ?? [],
          seconds: r.seconds,
          partial: r.partial,
          meanDeltaMs: r.report?.meanDeltaMs,
          stdDeltaMs: r.report?.stdDeltaMs,
        });
      },
    });
  }, [engine, piece, tempo, addAttempt, addHeat, offerGhost, effects, stat?.best]);

  // nhập liệu → engine
  useEffect(() => pianoInput.subscribe((e) => engine.handleInput(e)), [engine]);
  useEffect(() => () => engine.stop(false), [engine]);

  // tab ẩn / tắt màn hình: khung hình ngừng chạy, giữ engine chạy bằng ticker
  useEffect(
    () =>
      startTicker(() => {
        if (document.hidden) engine.tick(performance.now(), HIDDEN_LOOKAHEAD_MS);
      }, 100),
    [engine],
  );
  const demoPlaying = mode === "watch" && status === "running";
  useEffect(() => {
    if (!demoPlaying) return;
    setBackgroundAudio(true);
    return () => setBackgroundAudio(false);
  }, [demoPlaying]);

  // vòng lặp khung hình
  const sheetRef = useRef<SheetHandle>(null);
  const fallingRef = useRef<FallingHandle>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    let lastSig = "";
    let lastCount = 0;
    const frame = () => {
      const now = performance.now();
      engine.tick(now);
      const beat = engine.getBeat(now);
      const active = engine.status === "running" || engine.status === "countin";
      sheetRef.current?.setBeat(Math.max(engine.fromBeat, beat), active || engine.isWait);
      fallingRef.current?.draw(beat);
      if (progressRef.current) progressRef.current.style.width = `${engine.progress * 100}%`;

      const marks = engine.keyHints(now);
      const fl = new Map<number, FlashKind>();
      for (const [m, f] of engine.flashes) {
        if (now - f.t < 260) fl.set(m, f.kind);
        else engine.flashes.delete(m);
      }
      const sig =
        [...marks].map(([m, k]) => `${m}${k.hand[0]}${k.finger ?? ""}${k.done ? "d" : ""}`).join(",") +
        "|" +
        [...fl].map(([m, k]) => `${m}${k}`).join(",");
      if (sig !== lastSig) {
        lastSig = sig;
        setKeyView({ marks, flashes: fl });
      }
      if (ghost) {
        const me = active ? myHits.current : 0;
        const other = active ? hitsUntil(ghost.hits, beat) : 0;
        setRace((r) => (r.me === me && r.ghost === other ? r : { me, ghost: other }));
      }
      const c = engine.countdown(now);
      if (c !== lastCount) {
        lastCount = c;
        setCountdown(c);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [engine, ghost]);

  const range = useMemo(() => {
    const { lo, hi } = pieceRange(piece);
    return autoRange(lo, hi, settings.keyboardRange);
  }, [piece, settings.keyboardRange]);
  const kb = useKeyboardView(range, keyView.marks.keys());

  const start = () => {
    void unlockAudio();
    setCounts({ perfect: 0, good: 0, ok: 0, miss: 0, extra: 0 });
    setResult(null);
    setMeasureScores(new Map());
    setWrongBars(new Set());
    setCombo(NO_COMBO);
    setRecord(false);
    myHits.current = 0;
    engine.start();
  };
  const stop = () => engine.stop();

  const suggestions = useMemo(
    () =>
      result?.report
        ? coach(result.report, { piece, tempoPct: tempo, latencyMs: settings.latencyMs, mode: result.mode === "wait" ? "wait" : "play" })
            // "đã thuần thục bài này" không đúng khi mới tập một phần
            .filter((s) => !(result.partial && s.id === "master"))
        : [],
    [result, piece, tempo, settings.latencyMs],
  );

  const apply = (a: CoachAction) => {
    setResult(null);
    if (a.kind === "loop") setLoop({ from: a.from, to: a.to });
    else if (a.kind === "tempo") setTempo(a.pct);
    else if (a.kind === "mode") setMode(a.mode);
    else if (a.kind === "hands") setHands(a.hands);
    else if (a.kind === "latency") {
      settings.set({ latencyMs: Math.round(a.ms) });
      toast.success(`Đã bù độ trễ ${Math.round(a.ms)} ms`);
    }
    toast.message("Đã áp dụng gợi ý — nhấn Bắt đầu để thử lại");
  };

  const onMeasureClick = (m: number) => {
    if (engine.status === "running" || engine.status === "countin") return;
    setLoop((l) => {
      if (!l) return { from: m, to: m };
      if (m >= l.from && m <= l.to) return null;
      return m < l.from ? { from: m, to: l.to } : { from: l.from, to: m };
    });
  };

  const running = status === "running" || status === "countin";
  const nextLesson = useMemo(() => {
    const cur = lesson ? LESSONS.find((l) => l.id === lesson) : undefined;
    return cur ? nextLessonAfter(cur.id) : undefined;
  }, [lesson]);

  const showSheet = view !== "falling";
  const showFalling = view !== "sheet";

  return (
    <div data-focus-root className="flex h-dvh flex-col bg-background">
      {/* thanh tiêu đề */}
      <header data-focus-hide className="flex items-center gap-3 border-b px-3 py-2">
        <Button variant="ghost" size="icon" onClick={() => (lesson ? router.push(`/learn/${lesson}/#thuc-hanh`) : router.back())} aria-label="Quay lại">
          <ArrowLeft className="size-5" />
        </Button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-base font-semibold leading-tight">{piece.title}</h1>
          <p className="truncate text-xs text-muted-foreground">
            {piece.composer ? `${piece.composer} · ` : ""}
            {keyNameVi(piece.fifths, piece.minor)} · {piece.timeSig[0]}/{piece.timeSig[1]} · ♩={piece.bpm} · {total} ô nhịp
            {stat ? ` · Kỷ lục ${stat.best}%` : ""}
          </p>
        </div>
        <MidiChip className="hidden sm:inline-flex" />
        <Button variant="ghost" size="icon" asChild aria-label="Đóng">
          <Link href="/library">
            <X className="size-5" />
          </Link>
        </Button>
      </header>

      {/* điều khiển */}
      <div data-focus-hide className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b bg-muted/30 px-3 py-2">
        <Segmented
          value={mode}
          onChange={(v) => setMode(v)}
          options={[
            { value: "watch", label: <span className="flex items-center gap-1"><Eye className="hidden size-3.5 sm:block" />Xem mẫu</span> },
            { value: "wait", label: <span className="flex items-center gap-1"><Footprints className="hidden size-3.5 sm:block" />Học từng nốt</span> },
            { value: "play", label: <span className="flex items-center gap-1"><Gauge className="hidden size-3.5 sm:block" />Chấm điểm</span> },
          ]}
        />
        <Segmented
          value={hands}
          onChange={setHands}
          size="sm"
          options={[
            { value: "both", label: "Hai tay" },
            { value: "right", label: "Tay phải", disabled: !hasRight },
            { value: "left", label: "Tay trái", disabled: !hasLeft },
          ]}
        />
        <div className={cn("flex items-center gap-2", mode === "wait" && "opacity-40")}>
          <Timer className="size-4 text-muted-foreground" />
          <Slider
            className="w-32"
            min={30}
            max={120}
            step={5}
            value={[tempo]}
            disabled={mode === "wait"}
            onValueChange={(v) => setTempo(v[0])}
            aria-label="Tốc độ"
          />
          <span className="w-20 text-xs tabular-nums">
            {tempo}% · ♩={Math.round((piece.bpm * tempo) / 100)}
          </span>
        </div>
        <label className={cn("flex items-center gap-1.5 text-xs", mode === "wait" && "opacity-40")}>
          <Switch checked={metronome} onCheckedChange={setMetronome} disabled={mode === "wait"} /> Metronome
        </label>
        <label className="flex items-center gap-1.5 text-xs">
          <Switch checked={repeat} onCheckedChange={setRepeat} disabled={mode === "play"} />
          <Repeat className="size-3.5" /> Lặp
        </label>
        <label className="flex items-center gap-1.5 text-xs">
          <Switch checked={effects} onCheckedChange={(v) => settings.set({ effects: v })} /> Hiệu ứng
        </label>
        {ghostRun && mode === "play" ? (
          <label className="flex items-center gap-1.5 text-xs">
            <Switch checked={settings.ghost} onCheckedChange={(v) => settings.set({ ghost: v })} /> Bóng ma ({ghostRun.score}%)
          </label>
        ) : null}
        {loop ? (
          <Badge variant="secondary" className="gap-1">
            Ô {loop.from + 1}–{loop.to + 1}
            <button onClick={() => setLoop(null)} aria-label="Bỏ lặp đoạn">
              <X className="size-3" />
            </button>
          </Badge>
 ) : null}
        <div className="ml-auto flex items-center gap-2">
          <Segmented
            value={view}
            onChange={setView}
            size="sm"
            className="hidden md:inline-flex"
            options={[
              { value: "both", label: "Cả hai" },
              { value: "sheet", label: "Bản nhạc" },
              { value: "falling", label: "Thác nốt" },
            ]}
          />
          {running ? (
            <Button variant="destructive" onClick={stop}>
              <Square className="size-4" /> Dừng
            </Button>
          ) : (
            <Button onClick={start} size="lg">
              <Play className="size-4" /> {status === "finished" ? "Chơi lại" : "Bắt đầu"}
            </Button>
          )}
        </div>
      </div>

      <div data-focus-hide>
        <MeasureStrip
          total={total}
          loop={loop}
          scores={measureScores}
          wrong={wrongBars}
          heat={heat}
          disabled={running}
          onToggle={onMeasureClick}
        />
      </div>

      {/* tiến độ */}
      <div data-focus-hide className="h-1 bg-muted">
        <div ref={progressRef} className="h-full bg-primary" style={{ width: 0 }} />
      </div>

      {/* sân khấu */}
      <div data-focus-sheet className="relative flex min-h-0 flex-1 flex-col">
        {showSheet ? (
          <SheetMusic
            ref={sheetRef}
            piece={piece}
            loop={loop}
            scores={measureScores}
            onMeasureClick={onMeasureClick}
            className={cn("min-h-0 border-b bg-card", showFalling ? "flex-[1.05] [--sheet-cap:60%]" : "flex-1")}
          />
        ) : null}
        {showFalling ? (
          <div data-focus-hide={view === "both" || undefined} className="relative min-h-0 flex-1 bg-muted">
            <FallingNotes ref={fallingRef} engine={engine} lo={kb.lo} hi={kb.hi} ghost={ghost?.presses} />
            {mode === "wait" && status === "running" ? (
              <p className="pointer-events-none absolute left-1/2 top-2 -translate-x-1/2 rounded-full bg-background/80 px-3 py-1 text-xs text-muted-foreground">
                Bấm đúng nốt đang sáng trên đàn để đi tiếp
              </p>
            ) : null}
          </div>
        ) : null}

        {effects ? (
          <>
            <FxCanvas
              ref={fxRef}
              lo={kb.lo}
              hi={kb.hi}
              held={() => (running ? [...pianoInput.down.keys()].map((m) => [m, `--hand-${keyView.marks.get(m)?.hand ?? "right"}`] as [number, string]) : [])}
            />
            {running ? <ComboHud combo={combo} /> : null}
          </>
        ) : null}
        {ghost && running ? (
          <div className="pointer-events-none absolute left-3 top-3 z-20 rounded bg-background/90 px-2 py-1 text-xs font-semibold tabular-nums">
            Bạn {race.me} · 👻 {race.ghost}
          </div>
        ) : null}

        {countdown > 0 ? (
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <span className="rounded-full bg-primary/90 px-10 py-6 text-7xl font-bold text-primary-foreground shadow-xl">
              {countdown}
            </span>
          </div>
        ) : null}

        {mode === "play" && (running || result) ? (
          <div className="pointer-events-none absolute right-3 top-3 flex gap-1.5 text-xs font-semibold">
            <span className="rounded bg-good/90 px-2 py-1 text-black">✓ {counts.perfect + counts.good + counts.ok}</span>
            <span className="rounded bg-bad/90 px-2 py-1 text-white">✗ {counts.miss}</span>
            {counts.extra ? <span className="rounded bg-warn/90 px-2 py-1 text-black">+ {counts.extra}</span> : null}
          </div>
        ) : null}
      </div>

      <PianoDock
        view={kb}
        focusActions={
          running ? (
            <Button variant="destructive" size="sm" className="h-8" onClick={stop}>
              <Square className="size-4" /> {countdown > 0 ? `Đếm ${countdown}` : "Dừng"}
            </Button>
          ) : (
            <Button size="sm" className="h-8" onClick={start}>
              <Play className="size-4" /> {status === "finished" ? "Chơi lại" : "Bắt đầu"}
            </Button>
          )
        }
        marks={keyView.marks}
        flashes={keyView.flashes}
        pressed={pressed}
        labels={settings.noteLabels}
        showFingers={settings.showFingers}
        height={Math.min(190, Math.max(120, Math.round(typeof window !== "undefined" ? window.innerHeight * 0.2 : 150)))}
      />

      <ReportDialog
        result={result}
        suggestions={suggestions}
        onClose={() => setResult(null)}
        onRetry={start}
        onApply={apply}
        record={record}
        onNext={nextLesson ? () => router.push(`/learn/${nextLesson.id}/`) : undefined}
      />
    </div>
  );
}
