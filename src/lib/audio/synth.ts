"use client";

/**
 * Bộ tổng hợp piano nhẹ bằng Web Audio (không cần tải sample, chạy offline).
 * Thời gian nhận vào là performance.now() (ms) để khớp với đồng hồ của engine.
 */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let comp: DynamicsCompressorNode | null = null;
let volume = 0.8;

interface Voice {
  stop: (at?: number) => void;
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
  }
  return ctx;
}

/** Gọi trong sự kiện người dùng (chạm/click) để mở khoá âm thanh trên iOS/Android. */
export async function unlockAudio() {
  const c = getCtx();
  if (c && c.state !== "running") await c.resume();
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

const freq = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

/** Phát một nốt; trả về hàm dừng. dur (giây) = thời gian giữ trước khi nhả. */
export function playNote(midi: number, velocity = 90, atPerfMs?: number, durSec?: number): Voice | null {
  const c = getCtx();
  if (!c || !master) return null;
  const t0 = toCtxTime(c, atPerfMs);
  const f = freq(midi);
  const v = Math.pow(velocity / 127, 1.4) * 0.5;
  const out = c.createGain();
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = Math.min(9000, f * 6 + 800);
  out.connect(lp).connect(master);

  // Thân âm: các hoà âm với tốc độ tắt khác nhau cho cảm giác "gõ dây"
  const partials: [number, number, number][] = [
    [1, 1, 2.8],
    [2, 0.45, 1.6],
    [3, 0.22, 1.0],
    [4, 0.1, 0.6],
  ];
  const oscs: OscillatorNode[] = [];
  const decayScale = Math.max(0.5, 1.6 - (midi - 36) / 60);
  for (const [mult, amp, decay] of partials) {
    const o = c.createOscillator();
    o.type = "sine";
    o.frequency.value = f * mult * (mult > 1 ? 1.0004 : 1);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(v * amp, t0 + 0.004);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0001, v * amp * 0.25), t0 + 0.15 * decay);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + decay * decayScale + 1.5);
    o.connect(g).connect(out);
    o.start(t0);
    oscs.push(o);
  }
  const endNatural = t0 + 4.5;
  oscs.forEach((o) => o.stop(endNatural));

  let stopped = false;
  const stopCtx = (t: number) => {
    if (stopped) return;
    stopped = true;
    const when = Math.max(t0 + 0.05, t);
    out.gain.cancelScheduledValues(when);
    out.gain.setValueAtTime(1, when);
    out.gain.exponentialRampToValueAtTime(0.0001, when + 0.35);
  };
  const voice: Voice = { stop: (atMs) => stopCtx(toCtxTime(c, atMs)) };
  if (durSec !== undefined) stopCtx(t0 + durSec);
  return voice;
}

/** Dùng cho phím bấm trực tiếp: giữ đến khi nhả. */
export function pressNote(midi: number, velocity = 90) {
  live.get(midi)?.stop();
  const v = playNote(midi, velocity);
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
