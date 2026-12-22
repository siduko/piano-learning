"use client";

import { useEffect } from "react";
import { pressNote, releaseAll, releaseNote, setVolume, unlockAudio } from "@/lib/audio/synth";
import { autoConnectMidi } from "@/lib/input/midi";
import { KEYBOARD_MAP, pianoInput } from "@/lib/input/piano-input";
import { useSettings } from "@/lib/store/settings";

/**
 * Cầu nối toàn cục: phím máy tính → pianoInput, pianoInput → âm thanh synth,
 * mở khoá audio ở lần chạm đầu tiên, tự nối lại MIDI.
 */
export function InputBridge() {
  useEffect(() => {
    autoConnectMidi();

    const unlock = () => void unlockAudio();
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });

    // Phím máy tính
    let octave = 4;
    const held = new Map<string, number>();
    const down = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === "z") octave = Math.max(1, octave - 1);
      else if (k === "x") octave = Math.min(7, octave + 1);
      else if (k in KEYBOARD_MAP) {
        const midi = (octave + 1) * 12 + KEYBOARD_MAP[k];
        held.set(k, midi);
        pianoInput.noteOn(midi, 90, "keyboard", e.timeStamp || performance.now());
      }
    };
    const up = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      const midi = held.get(k);
      if (midi !== undefined) {
        held.delete(k);
        pianoInput.noteOff(midi, "keyboard");
      }
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);

    // Âm thanh khi bấm phím
    const sustained = new Set<number>();
    const off = pianoInput.subscribe((e) => {
      const { soundOnInput } = useSettings.getState();
      const audible = soundOnInput === "on" || (soundOnInput === "auto" && e.source !== "midi");
      if (!audible) return;
      if (e.type === "on") {
        sustained.delete(e.midi);
        pressNote(e.midi, e.velocity);
      } else if (pianoInput.sustain) sustained.add(e.midi);
      else releaseNote(e.midi);
    });
    const offSus = pianoInput.onSustain((v) => {
      if (!v) {
        sustained.forEach((m) => releaseNote(m));
        sustained.clear();
      }
    });

    const unsub = useSettings.subscribe((s) => setVolume(s.volume));
    setVolume(useSettings.getState().volume);

    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      off();
      offSus();
      unsub();
      releaseAll();
    };
  }, []);
  return null;
}
