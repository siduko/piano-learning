export type InputSource = "midi" | "screen" | "keyboard";

export interface NoteEvent {
  type: "on" | "off";
  midi: number;
  velocity: number; // 1-127
  /** performance.now() (ms) — cùng gốc thời gian với MIDIMessageEvent.timeStamp */
  t: number;
  source: InputSource;
}

export type Pedal = "damper" | "sostenuto" | "soft";

type Listener = (e: NoteEvent) => void;

/**
 * Điểm hội tụ của mọi nguồn nhập: đàn MIDI (Yamaha P-45), bàn phím màn hình,
 * và bàn phím máy tính. Bài tập chỉ cần lắng nghe một nơi.
 */
class PianoInput {
  private listeners = new Set<Listener>();
  readonly down = new Map<number, InputSource>();
  /** thay object mới mỗi lần đổi để dùng được với useSyncExternalStore */
  pedals: Readonly<Record<Pedal, boolean>> = { damper: false, sostenuto: false, soft: false };
  private pedalListeners = new Set<(pedal: Pedal, down: boolean) => void>();

  subscribe(fn: Listener) {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  onPedal(fn: (pedal: Pedal, down: boolean) => void) {
    this.pedalListeners.add(fn);
    return () => {
      this.pedalListeners.delete(fn);
    };
  }

  noteOn(midi: number, velocity = 90, source: InputSource = "screen", t = performance.now()) {
    if (midi < 0 || midi > 127) return;
    this.down.set(midi, source);
    this.emit({ type: "on", midi, velocity: Math.max(1, Math.min(127, velocity)), t, source });
  }

  noteOff(midi: number, source: InputSource = "screen", t = performance.now()) {
    if (!this.down.has(midi)) return;
    this.down.delete(midi);
    this.emit({ type: "off", midi, velocity: 0, t, source });
  }

  setPedal(pedal: Pedal, down: boolean) {
    if (this.pedals[pedal] === down) return;
    this.pedals = { ...this.pedals, [pedal]: down };
    this.pedalListeners.forEach((f) => f(pedal, down));
  }

  releaseAll() {
    for (const m of [...this.down.keys()]) this.noteOff(m);
  }

  private emit(e: NoteEvent) {
    this.listeners.forEach((l) => l(e));
  }
}

export const pianoInput = new PianoInput();

/** Phím máy tính: hàng ASDF… là phím trắng, hàng trên là phím đen. Z/X đổi quãng tám. */
export const KEYBOARD_MAP: Record<string, number> = {
  a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11,
  k: 12, o: 13, l: 14, p: 15, ";": 16, "'": 17,
};
