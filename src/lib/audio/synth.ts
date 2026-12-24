"use client";

/**
 * Bộ tổng hợp piano nhẹ bằng Web Audio (không cần tải sample, chạy offline).
 * Thời gian nhận vào là performance.now() (ms) để khớp với đồng hồ của engine.
 */
import { applyTouch, noteFreq, routeNote, type Part } from "./sound";
import { voiceById, type VoiceDef } from "./voices";
import { PIANO_DEFAULTS, type PianoSound, type ReverbType } from "../store/piano";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let comp: DynamicsCompressorNode | null = null;
let volume = 0.8;
let sound: PianoSound = PIANO_DEFAULTS;
let fx: Effects | null = null;

/** Chuỗi hiệu ứng chỉ dành cho tiếng đàn; metronome và âm báo đi thẳng ra master. */
interface Effects {
  input: BiquadFilterNode;
  mid: BiquadFilterNode;
  high: BiquadFilterNode;
  tremoloDepth: GainNode;
  chorusWet: GainNode;
  convolver: ConvolverNode;
  reverbWet: GainNode;
  reverb?: ReverbType;
}

const REVERB_SEC: Record<Exclude<ReverbType, "off">, number> = { room: 0.8, stage: 1.6, hall: 2.6, church: 4.2 };

function impulse(c: AudioContext, seconds: number) {
  const len = Math.round(c.sampleRate * seconds);
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  }
  return buf;
}

function lfo(c: AudioContext, rate: number, depth: number, target: AudioParam) {
  const o = c.createOscillator();
  o.frequency.value = rate;
  const g = c.createGain();
  g.gain.value = depth;
  o.connect(g).connect(target);
  o.start();
  return g;
}

function buildEffects(c: AudioContext, out: AudioNode): Effects {
  const input = c.createBiquadFilter();
  input.type = "lowshelf";
  input.frequency.value = 250;
  const mid = c.createBiquadFilter();
  mid.type = "peaking";
  mid.frequency.value = 1100;
  mid.Q.value = 0.8;
  const high = c.createBiquadFilter();
  high.type = "highshelf";
  high.frequency.value = 3500;
  const tremolo = c.createGain();
  input.connect(mid).connect(high).connect(tremolo);
  const tremoloDepth = lfo(c, 5, 0, tremolo.gain);
  const delay = c.createDelay(0.1);
  delay.delayTime.value = 0.022;
  lfo(c, 0.9, 0.004, delay.delayTime);
  const chorusWet = c.createGain();
  const convolver = c.createConvolver();
  const reverbWet = c.createGain();
  tremolo.connect(out);
  tremolo.connect(delay).connect(chorusWet).connect(out);
  tremolo.connect(convolver).connect(reverbWet).connect(out);
  return { input, mid, high, tremoloDepth, chorusWet, convolver, reverbWet };
}

function applyEffects() {
  if (!ctx || !fx) return;
  const t = ctx.currentTime;
  const to = (p: AudioParam, v: number) => p.setTargetAtTime(v, t, 0.02);
  to(fx.input.gain, sound.eqLow);
  to(fx.mid.gain, sound.eqMid);
  to(fx.high.gain, sound.eqHigh + sound.brilliance * 9);
  to(fx.tremoloDepth.gain, sound.tremolo * 0.5);
  to(fx.chorusWet.gain, sound.chorus * 0.8);
  if (sound.reverb !== "off" && sound.reverb !== fx.reverb) {
    fx.convolver.buffer = impulse(ctx, REVERB_SEC[sound.reverb]);
    fx.reverb = sound.reverb;
  }
  to(fx.reverbWet.gain, sound.reverb === "off" ? 0 : sound.reverbDepth * 0.9);
}

/** Nhận cài đặt mới từ bảng đàn. */
export function setSound(next: PianoSound) {
  sound = next;
  applyEffects();
}

interface Voice {
  stop: (at?: number) => void;
  /** tắt ngay, kể cả tiếng đã hẹn giờ mà chưa vang */
  cancel: () => void;
}
const live = new Map<number, Voice>();

export function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC({ latencyHint: "interactive" });
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 6;
    master = ctx.createGain();
    master.gain.value = volume;
    master.connect(comp).connect(ctx.destination);
    fx = buildEffects(ctx, master);
    applyEffects();
  }
  return ctx;
}

/** Gọi trong sự kiện người dùng (chạm/click) để mở khoá âm thanh trên iOS/Android. */
export async function unlockAudio() {
  const c = getCtx();
  if (c && c.state !== "running") await c.resume();
}

/** AudioContext đang bị hệ điều hành treo: tiếng hẹn lúc này sẽ dồn lại rồi vang cùng lúc. */
export function audioStalled() {
  return !!ctx && ctx.state !== "running";
}

/** iOS: xin phát tiếp khi khoá màn hình / rời trình duyệt (Safari 16.4+). */
export function setBackgroundAudio(on: boolean) {
  if (typeof navigator === "undefined") return;
  const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
  if (session) session.type = on ? "playback" : "auto";
}

export function setVolume(v: number) {
  volume = v;
  if (master && ctx) master.gain.setTargetAtTime(v, ctx.currentTime, 0.02);
}

/** performance.now() → thời gian của AudioContext */
function toCtxTime(c: AudioContext, perfMs?: number) {
  if (perfMs === undefined) return c.currentTime;
  return Math.max(c.currentTime, c.currentTime + (perfMs - performance.now()) / 1000);
}

/** Một tiếng (một giọng đàn, một cao độ). */
function playPart(c: AudioContext, part: Part, velocity: number, t0: number, durSec?: number): Voice {
  const def: VoiceDef = voiceById(part.voice);
  const f = noteFreq(part.midi, sound);
  const v = Math.pow(velocity / 127, 1.4) * 0.5 * part.gain;
  const release = Math.max(0.03, def.release * sound.release);
  const out = c.createGain();
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = Math.min(16000, (f * def.bright + 800) * Math.pow(2, sound.brilliance));
  out.connect(lp).connect(fx!.input);

  // Thân âm: các hoà âm với tốc độ tắt khác nhau cho cảm giác "gõ dây"
  const decayScale = Math.max(0.5, 1.6 - (part.midi - 36) / 60);
  const oscs: OscillatorNode[] = [];
  const carriers: OscillatorNode[] = [];
  const osc = (type: OscillatorType, hz: number) => {
    const o = c.createOscillator();
    o.type = type;
    o.frequency.value = hz;
    o.start(t0);
    oscs.push(o);
    return o;
  };
  for (const [mult, amp, decay] of def.partials) {
    const o = osc(def.wave ?? "sine", f * mult * (mult > 1 ? 1.0004 : 1));
    carriers.push(o);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(v * amp, t0 + def.attack);
    if (!def.held) {
      g.gain.exponentialRampToValueAtTime(Math.max(0.0001, v * amp * 0.25), t0 + 0.15 * decay);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + decay * decayScale + 1.5);
    }
    o.connect(g).connect(out);
  }
  if (def.fm) {
    const depth = c.createGain();
    depth.gain.setValueAtTime(f * def.fm.index * (velocity / 127), t0);
    depth.gain.exponentialRampToValueAtTime(1, t0 + def.fm.decay);
    osc("sine", f * def.fm.ratio).connect(depth);
    carriers.forEach((o) => depth.connect(o.frequency));
  }
  if (def.vibrato) {
    const depth = c.createGain();
    depth.gain.value = def.vibrato.cents;
    osc("sine", def.vibrato.rate).connect(depth);
    carriers.forEach((o) => depth.connect(o.detune));
  }
  if (!def.held) oscs.forEach((o) => o.stop(t0 + 4.5));

  let stopped = false;
  const stopCtx = (t: number) => {
    if (stopped) return;
    stopped = true;
    const when = Math.max(t0 + 0.05, t);
    out.gain.cancelScheduledValues(when);
    out.gain.setValueAtTime(1, when);
    out.gain.exponentialRampToValueAtTime(0.0001, when + release);
    oscs.forEach((o) => o.stop(when + release + 0.05));
  };
  if (durSec !== undefined) stopCtx(t0 + durSec);
  const cancel = () => {
    const t = c.currentTime;
    out.gain.cancelScheduledValues(t);
    out.gain.setValueAtTime(out.gain.value, t);
    out.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
    // dừng trước giờ bắt đầu thì oscillator không bao giờ phát
    oscs.forEach((o) => o.stop(t + 0.05));
  };
  return { stop: (atMs) => stopCtx(toCtxTime(c, atMs)), cancel };
}

/** Phát một phím theo tiếng đang chọn; trả về hàm dừng. dur (giây) = thời gian giữ trước khi nhả. */
export function playNote(midi: number, velocity = 90, atPerfMs?: number, durSec?: number): Voice | null {
  const c = getCtx();
  if (!c || !fx) return null;
  const t0 = toCtxTime(c, atPerfMs);
  const parts = routeNote(midi, sound).map((p) => playPart(c, p, velocity, t0, durSec));
  return { stop: (at) => parts.forEach((p) => p.stop(at)), cancel: () => parts.forEach((p) => p.cancel()) };
}

/** Dùng cho phím bấm trực tiếp: giữ đến khi nhả. */
export function pressNote(midi: number, velocity = 90, soft = false) {
  live.get(midi)?.stop();
  const touched = applyTouch(velocity, sound.touch, sound.fixedVelocity);
  const v = playNote(midi, soft ? Math.round(touched * 0.6) : touched);
  if (v) live.set(midi, v);
}

export function releaseNote(midi: number) {
  live.get(midi)?.stop();
  live.delete(midi);
}

export function releaseAll() {
  live.forEach((v) => v.stop());
  live.clear();
}

export function click(atPerfMs: number, accent = false, vol = 0.5) {
  const c = getCtx();
  if (!c || !master) return;
  const t0 = toCtxTime(c, atPerfMs);
  const o = c.createOscillator();
  o.type = "square";
  o.frequency.value = accent ? 1500 : 1000;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(vol * (accent ? 0.5 : 0.32), t0 + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.06);
  o.connect(g).connect(master);
  o.start(t0);
  o.stop(t0 + 0.08);
  return () => o.stop();
}

/** Âm báo đúng/sai cho bài tập. */
export function blip(kind: "ok" | "bad" | "done") {
  const c = getCtx();
  if (!c || !master) return;
  const seq = kind === "ok" ? [880] : kind === "bad" ? [180] : [660, 880, 1320];
  seq.forEach((f, i) => {
    const t0 = c.currentTime + i * 0.09;
    const o = c.createOscillator();
    o.type = kind === "bad" ? "sawtooth" : "triangle";
    o.frequency.value = f;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(kind === "bad" ? 0.12 : 0.2, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + (kind === "bad" ? 0.18 : 0.25));
    o.connect(g).connect(master!);
    o.start(t0);
    o.stop(t0 + 0.3);
  });
}
