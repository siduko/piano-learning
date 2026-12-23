"use client";

import { create } from "zustand";
import { pianoInput } from "./piano-input";

export interface MidiPort {
  id: string;
  name: string;
}

interface MidiState {
  status: "idle" | "requesting" | "ready" | "denied" | "unsupported" | "error";
  error?: string;
  inputs: MidiPort[];
  outputs: MidiPort[];
  /** Có cổng đầu vào đang kết nối (dùng để tự tắt tiếng giả lập). */
  lastActivity: number;
  connect: () => Promise<void>;
}

let access: MIDIAccess | null = null;
const bound = new Set<string>();

function handleMessage(ev: MIDIMessageEvent) {
  const d = ev.data;
  if (!d || d.length < 1) return;
  const status = d[0] & 0xf0;
  const t = ev.timeStamp || performance.now();
  if (status === 0x90 && d[2] > 0) pianoInput.noteOn(d[1], d[2], "midi", t);
  else if (status === 0x80 || (status === 0x90 && d[2] === 0)) pianoInput.noteOff(d[1], "midi", t);
  else if (status === 0xb0 && d[1] === 64) pianoInput.setPedal("damper", d[2] >= 64);
  else if (status === 0xb0 && d[1] === 66) pianoInput.setPedal("sostenuto", d[2] >= 64);
  else if (status === 0xb0 && d[1] === 67) pianoInput.setPedal("soft", d[2] >= 64);
  else if (status === 0xb0 && (d[1] === 123 || d[1] === 120)) pianoInput.releaseAll();
}

function snapshot(): Pick<MidiState, "inputs" | "outputs"> {
  const inputs: MidiPort[] = [];
  const outputs: MidiPort[] = [];
  access?.inputs.forEach((p) => p.state === "connected" && inputs.push({ id: p.id, name: p.name ?? "MIDI input" }));
  access?.outputs.forEach((p) => p.state === "connected" && outputs.push({ id: p.id, name: p.name ?? "MIDI output" }));
  return { inputs, outputs };
}

function bindInputs(set: (s: Partial<MidiState>) => void) {
  access?.inputs.forEach((port) => {
    if (port.state === "connected" && !bound.has(port.id)) {
      port.onmidimessage = (e) => {
        handleMessage(e);
        set({ lastActivity: performance.now() });
      };
      bound.add(port.id);
    }
    if (port.state === "disconnected") bound.delete(port.id);
  });
}

export const useMidi = create<MidiState>((set) => ({
  status: "idle",
  inputs: [],
  outputs: [],
  lastActivity: 0,
  async connect() {
    if (typeof navigator === "undefined" || !("requestMIDIAccess" in navigator)) {
      set({ status: "unsupported" });
      return;
    }
    set({ status: "requesting", error: undefined });
    try {
      access = await navigator.requestMIDIAccess({ sysex: false });
      bindInputs(set);
      set({ status: "ready", ...snapshot() });
      access.onstatechange = () => {
        bindInputs(set);
        set({ ...snapshot() });
      };
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      set({ status: /denied|permission|secur/i.test(msg) ? "denied" : "error", error: msg });
    }
  },
}));

/** Tự kết nối lại nếu người dùng đã cấp quyền trước đó. */
export async function autoConnectMidi() {
  try {
    if (!("requestMIDIAccess" in navigator)) return;
    const perm = await navigator.permissions?.query({ name: "midi" as PermissionName });
    if (perm?.state === "granted") await useMidi.getState().connect();
  } catch {
    /* trình duyệt không hỗ trợ permissions.query('midi') */
  }
}

/** Gửi nốt tới đàn (để bản demo phát bằng loa của P-45). */
export function midiOut(outputId: string | undefined) {
  const port = outputId ? access?.outputs.get(outputId) : undefined;
  return {
    available: !!port,
    on(midi: number, vel: number, at?: number) {
      port?.send([0x90, midi, vel], at);
    },
    off(midi: number, at?: number) {
      port?.send([0x80, midi, 0], at);
    },
    program(n: number) {
      port?.send([0xc0, n]);
    },
    /** value 0..1 */
    control(cc: number, value: number) {
      port?.send([0xb0, cc, Math.round(Math.max(0, Math.min(1, value)) * 127)]);
    },
    panic() {
      port?.send([0xb0, 123, 0]);
    },
  };
}

export function isLikelyYamaha(name: string) {
  return /yamaha|p-?45|digital piano|usb.?midi/i.test(name);
}
