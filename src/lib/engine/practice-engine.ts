import { audioStalled, click, playNote, unlockAudio } from "../audio/synth";
import type { NoteEvent } from "../input/piano-input";
import { midiOut } from "../input/midi";
import { clickUnit } from "../music/theory";
import {
  filterHands,
  groupByOnset,
  measureCount,
  measureOf,
  pieceMeasureLen,
  type Group,
  type HandSel,
} from "../music/piece-utils";
import type { Hand, Note, Piece } from "../music/types";
import { DEFAULT_WINDOWS, expectedFromNotes, Judge, type Grade, type NoteOnResult, type Report } from "../scoring/judge";

export type Mode = "watch" | "wait" | "play";
export type Status = "idle" | "countin" | "running" | "finished";

export interface EngineConfig {
  piece: Piece;
  mode: Mode;
  hands: HandSel;
  tempoPct: number;
  metronome: boolean;
  /** ô nhịp (0-based, gồm cả 2 đầu) */
  loop: { from: number; to: number } | null;
  /** tự lặp lại khi chạy xong (chỉ watch/wait) */
  repeat: boolean;
  latencyMs: number;
  metronomeVol: number;
  midiOutId: string;
  demoToPiano: boolean;
}

export interface WaitSummary {
  groups: number;
  wrong: number;
  seconds: number;
}

export interface HitSample {
  beat: number;
  /** ms; dương = trễ */
  deltaMs: number;
  velocity: number;
  hand: Hand;
  source: NoteEvent["source"];
}

export interface FinishResult {
  mode: Mode;
  score: number;
  stars: 0 | 1 | 2 | 3;
  report?: Report;
  wait?: WaitSummary;
  /** play mode: từng nốt đánh đúng */
  hits?: HitSample[];
  /** play mode: mọi lần bấm, [beat, midi] */
  presses?: [number, number][];
  seconds: number;
  /** chỉ tập một phần bài (một tay / đoạn lặp) → không tính kỷ lục */
  partial: boolean;
}

export interface KeyHint {
  hand: Hand;
  finger?: number;
  /** đã bấm đúng (wait mode) */
  done?: boolean;
}

export type JudgeEvent =
  | { kind: "hit"; midi: number; grade: Exclude<Grade, "miss">; delta: number; hand: Hand }
  | { kind: "miss"; midi: number }
  | { kind: "extra"; midi: number };

export interface EngineHandlers {
  onStatus?: (s: Status) => void;
  onJudge?: (e: JudgeEvent) => void;
  onFinish?: (r: FinishResult) => void;
}

const LOOKAHEAD_MS = 140;
/** tab ẩn / tắt màn hình: bộ đếm giờ có thể thưa đi nên hẹn trước xa hơn */
export const HIDDEN_LOOKAHEAD_MS = 1500;
/** trễ quá mức này thì bỏ tiếng đã lỡ thay vì phát bù */
const LATE_MS = 250;

export class PracticeEngine {
  cfg: EngineConfig;
  handlers: EngineHandlers;
  status: Status = "idle";
  /** các nốt cần chơi trong phạm vi, đã sắp xếp theo (start, midi) — id = chỉ số */
  notes: Note[] = [];
  /** kết quả từng nốt (play mode) */
  results = new Map<number, Grade>();
  fromBeat = 0;
  toBeat = 0;
  spb = 0.6;

  private t0 = 0;
  private judge: Judge | null = null;
  private groups: Group[] = [];
  private gi = 0;
  private satisfied = new Set<number>();
  private wrong = 0;
  private hits: HitSample[] = [];
  private presses: [number, number][] = [];
  private startedAt = 0;
  private nextNote = 0;
  private nextClick = 0;
  private clickUnitBeats = 1;
  private countInBeats = 0;
  private mlen = 4;
  /** đối với wait mode: beat hiện tại */
  private waitBeat = 0;
  private restart: ReturnType<typeof setTimeout> | undefined;
  /** tiếng đã hẹn giờ, để dừng phiên thì huỷ được */
  private queued: { end: number; cancel: () => void }[] = [];
  readonly flashes = new Map<number, { kind: "perfect" | "good" | "ok" | "miss" | "extra"; t: number }>();

  constructor(cfg: EngineConfig, handlers: EngineHandlers = {}) {
    this.cfg = cfg;
    this.handlers = handlers;
    this.configure(cfg);
  }

  setHandlers(h: EngineHandlers) {
    this.handlers = h;
  }

  configure(cfg: EngineConfig) {
    clearTimeout(this.restart);
    this.cfg = cfg;
    const p = cfg.piece;
    this.mlen = pieceMeasureLen(p);
    const total = measureCount(p);
    const loop = cfg.loop && cfg.loop.from <= cfg.loop.to ? cfg.loop : null;
    this.fromBeat = loop ? loop.from * this.mlen : 0;
    this.toBeat = loop ? Math.min(total, loop.to + 1) * this.mlen : total * this.mlen;
    this.spb = 60 / ((p.bpm * cfg.tempoPct) / 100);
    this.clickUnitBeats = clickUnit(p.timeSig);
    this.notes = filterHands(p.notes, cfg.hands)
      .filter((n) => n.start >= this.fromBeat - 1e-6 && n.start < this.toBeat - 1e-6)
      .slice()
      .sort((a, b) => a.start - b.start || a.midi - b.midi);
    this.groups = groupByOnset(this.notes);
    if (this.status === "idle" || this.status === "finished") this.waitBeat = this.groups[0]?.start ?? this.fromBeat;
  }

  private setStatus(s: Status) {
    this.status = s;
    this.handlers.onStatus?.(s);
  }

  get isWait() {
    return this.cfg.mode === "wait";
  }

  getBeat(now = performance.now()): number {
    if (this.status === "idle" || this.status === "finished") return this.isWait ? this.waitBeat : this.fromBeat;
    if (this.isWait) return this.waitBeat;
    return this.fromBeat + (now - this.t0) / 1000 / this.spb;
  }

  /** Bắt đầu / chạy lại. Phải gọi từ cử chỉ người dùng (để mở khoá âm thanh). */
  start() {
    this.stop(false);
    this.results.clear();
    this.flashes.clear();
    this.wrong = 0;
    this.hits = [];
    this.presses = [];
    this.satisfied.clear();
    this.gi = 0;
    this.nextNote = 0;
    const now = performance.now();
    this.startedAt = now;

    if (this.isWait) {
      this.waitBeat = this.groups[0]?.start ?? this.fromBeat;
      this.setStatus(this.groups.length ? "running" : "finished");
      return;
    }

    this.countInBeats = this.cfg.mode === "play" ? this.mlen : 0;
    this.t0 = now + this.countInBeats * this.spb * 1000 + 60;
    this.nextClick = -Math.round(this.countInBeats / this.clickUnitBeats);
    if (this.cfg.mode === "play") {
      const exp = expectedFromNotes(this.notes, this.spb, (b) => measureOf({ timeSig: this.cfg.piece.timeSig }, b), this.fromBeat);
      this.judge = new Judge(exp);
    } else this.judge = null;
    this.setStatus(this.countInBeats > 0 ? "countin" : "running");
  }

  stop(emit = true) {
    clearTimeout(this.restart);
    // chạy xong tự nhiên thì để tiếng ngân hết
    if (this.status === "running" || this.status === "countin") this.queued.forEach((q) => q.cancel());
    this.queued = [];
    if (this.cfg.demoToPiano && this.cfg.midiOutId) midiOut(this.cfg.midiOutId).panic();
    if (emit && this.status !== "idle") this.setStatus("idle");
    else if (!emit) this.status = "idle";
  }

  /** Gọi mỗi khung hình. */
  tick(now = performance.now(), lookahead = LOOKAHEAD_MS) {
    if (this.status === "idle" || this.status === "finished" || this.isWait) return;
    if (this.status === "countin" && now >= this.t0) this.setStatus("running");

    const horizon = now + lookahead;
    const unitMs = this.clickUnitBeats * this.spb * 1000;

    const stalled = audioStalled();
    if (stalled) void unlockAudio();
    // lúc mới bắt đầu AudioContext đang được mở khoá, vẫn hẹn tiếng như thường
    const mute = stalled && now - this.startedAt > 1000;
    this.queued = this.queued.filter((q) => q.end > now);

    // metronome + đếm nhịp
    for (;;) {
      const at = this.t0 + this.nextClick * unitMs;
      if (at > horizon) break;
      const beat = this.fromBeat + this.nextClick * this.clickUnitBeats;
      if (beat >= this.toBeat - 1e-6) break;
      if ((this.nextClick < 0 || this.cfg.metronome) && !mute && at > now - LATE_MS) {
        const strong = Math.abs(beat / this.mlen - Math.round(beat / this.mlen)) < 1e-6;
        const cancel = click(at, strong, this.cfg.metronomeVol);
        if (cancel) this.queued.push({ end: at + 80, cancel });
      }
      this.nextClick++;
    }

    // phát bản demo
    if (this.cfg.mode === "watch") {
      const out = this.cfg.demoToPiano ? midiOut(this.cfg.midiOutId) : null;
      while (this.nextNote < this.notes.length) {
        const n = this.notes[this.nextNote];
        const at = this.t0 + (n.start - this.fromBeat) * this.spb * 1000;
        if (at > horizon) break;
        const durSec = Math.max(0.08, n.dur * this.spb * 0.95);
        this.nextNote++;
        const end = at + durSec * 1000;
        // nốt đã lỡ (máy ngủ, trang bị đóng băng) thì bỏ, nếu không sẽ vang dồn một lúc
        if (at < now - LATE_MS) continue;
        if (out?.available) {
          out.on(n.midi, 80, at);
          out.off(n.midi, end);
        } else if (!mute) {
          const voice = playNote(n.midi, 78, at, durSec);
          if (voice) this.queued.push({ end, cancel: voice.cancel });
        }
      }
    } else if (this.judge) {
      const tSec = (now - this.t0) / 1000 - this.cfg.latencyMs / 1000;
      for (const e of this.judge.sweep(tSec)) {
        this.results.set(e.id, "miss");
        this.flash(e.midi, "miss", now);
        this.handlers.onJudge?.({ kind: "miss", midi: e.midi });
      }
    }

    if (this.getBeat(now) >= this.toBeat + 0.25) this.finish(now);
  }

  private flash(midi: number, kind: "perfect" | "good" | "ok" | "miss" | "extra", now = performance.now()) {
    this.flashes.set(midi, { kind, t: now });
  }

  handleInput(ev: NoteEvent) {
    if (ev.type !== "on") return;
    if (this.status === "idle" || this.status === "finished") return;
    const mode = this.cfg.mode;

    if (mode === "play" && this.judge) {
      const tSec = (ev.t - this.t0) / 1000 - this.cfg.latencyMs / 1000;
      // đang đếm nhịp vào: chỉ nhận nốt đầu bấm sớm trong cửa sổ chấm, còn lại là bấm thử
      if (this.status === "countin" && tSec < -DEFAULT_WINDOWS.ok) return;
      const r: NoteOnResult = this.judge.noteOn(ev.midi, tSec);
      this.presses.push([this.fromBeat + tSec / this.spb, ev.midi]);
      if (r.kind === "hit") {
        this.results.set(r.note.id, r.grade);
        this.flash(ev.midi, r.grade, ev.t);
        const { beat, hand } = r.note;
        this.hits.push({ beat, hand, deltaMs: Math.round(r.delta * 1000), velocity: ev.velocity, source: ev.source });
        this.handlers.onJudge?.({ kind: "hit", midi: ev.midi, grade: r.grade, delta: r.delta, hand });
      } else {
        this.flash(ev.midi, "extra", ev.t);
        this.handlers.onJudge?.({ kind: "extra", midi: ev.midi });
      }
    } else if (mode === "wait" && this.status === "running") {
      const g = this.groups[this.gi];
      if (!g) return;
      const target = g.notes.find((n) => n.midi === ev.midi);
      if (target) {
        this.satisfied.add(ev.midi);
        this.flash(ev.midi, "perfect", ev.t);
        this.handlers.onJudge?.({ kind: "hit", midi: ev.midi, grade: "perfect", delta: 0, hand: target.hand });
        if (g.notes.every((n) => this.satisfied.has(n.midi))) {
          this.satisfied.clear();
          this.gi++;
          if (this.gi >= this.groups.length) this.finish(ev.t);
          else this.waitBeat = this.groups[this.gi].start;
        }
      } else {
        this.wrong++;
        this.flash(ev.midi, "extra", ev.t);
        this.handlers.onJudge?.({ kind: "extra", midi: ev.midi });
      }
    }
  }

  private finish(now: number) {
    const seconds = Math.round((now - this.startedAt) / 1000);
    const partial = this.notes.length < this.cfg.piece.notes.length;
    let result: FinishResult;
    if (this.cfg.mode === "play" && this.judge) {
      const report = this.judge.finish();
      for (const [id, r] of this.judge.results) this.results.set(id, r.grade);
      result = { mode: "play", score: report.score, stars: report.stars, report, seconds, partial, hits: this.hits, presses: this.presses };
    } else if (this.cfg.mode === "wait") {
      const groups = this.groups.length;
      const score = groups ? Math.round((100 * groups) / (groups + this.wrong * 0.6)) : 0;
      const stars = (score >= 90 ? 3 : score >= 75 ? 2 : score >= 50 ? 1 : 0) as 0 | 1 | 2 | 3;
      result = { mode: "wait", score, stars, wait: { groups, wrong: this.wrong, seconds }, seconds, partial };
    } else {
      result = { mode: "watch", score: 0, stars: 0, seconds, partial };
    }
    this.setStatus("finished");
    if (this.cfg.midiOutId && this.cfg.demoToPiano) midiOut(this.cfg.midiOutId).panic();
    if (this.cfg.repeat && this.cfg.mode !== "play") {
      this.handlers.onFinish?.(result);
      // onFinish có thể đã dừng phiên, nên chỉ hẹn khi vẫn còn ở trạng thái finished
      if (this.status === "finished") this.restart = setTimeout(() => this.start(), 400);
      return;
    }
    this.handlers.onFinish?.(result);
  }

  /** Các phím cần/đang cần nhấn để hiển thị trên bàn phím. */
  keyHints(now = performance.now()): Map<number, KeyHint> {
    const out = new Map<number, KeyHint>();
    if (this.status === "idle" && !this.isWait) {
      // trước khi bắt đầu: gợi ý các nốt đầu tiên
      const first = this.groups[0];
      first?.notes.forEach((n) => out.set(n.midi, { hand: n.hand, finger: n.finger }));
      return out;
    }
    if (this.isWait) {
      const g = this.groups[Math.min(this.gi, this.groups.length - 1)];
      if (this.status === "finished" || !g) return out;
      for (const n of g.notes) out.set(n.midi, { hand: n.hand, finger: n.finger, done: this.satisfied.has(n.midi) });
      return out;
    }
    const beat = this.getBeat(now);
    const window = this.cfg.mode === "play" ? 0.4 : 0.05;
    for (let id = 0; id < this.notes.length; id++) {
      const n = this.notes[id];
      if (n.start > beat + window) break;
      if (n.start + n.dur > beat - 0.02) {
        const r = this.results.get(id);
        if (this.cfg.mode === "play" && r && r !== "miss" && n.start < beat) continue;
        out.set(n.midi, { hand: n.hand, finger: n.finger });
      }
    }
    return out;
  }

  /** Số nhịp đếm còn lại trong lúc đếm nhịp vào (0 nếu không đếm). */
  countdown(now = performance.now()): number {
    if (this.status !== "countin") return 0;
    return Math.max(1, Math.ceil((this.t0 - 60 - now) / 1000 / (this.spb * this.clickUnitBeats)));
  }

  get progress() {
    const span = this.toBeat - this.fromBeat;
    return span > 0 ? Math.max(0, Math.min(1, (this.getBeat() - this.fromBeat) / span)) : 0;
  }
}
