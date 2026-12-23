"use client";

import { useEffect } from "react";
import { pressNote, releaseAll, releaseNote, setSound, setVolume, unlockAudio } from "@/lib/audio/synth";
import { Pedals } from "@/lib/audio/pedals";
import { voiceById } from "@/lib/audio/voices";
import { autoConnectMidi, midiOut } from "@/lib/input/midi";
import { KEYBOARD_MAP, pianoInput } from "@/lib/input/piano-input";
import { usePiano } from "@/lib/store/piano";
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
    const pedals = new Pedals();
    const off = pianoInput.subscribe((e) => {
      const { soundOnInput } = useSettings.getState();
      const audible = soundOnInput === "on" || (soundOnInput === "auto" && e.source !== "midi");
      if (e.type === "on") {
        pedals.noteOn(e.midi);
        if (audible) pressNote(e.midi, e.velocity, pianoInput.pedals.soft);
      } else if (pedals.noteOff(e.midi)) releaseNote(e.midi);
    });
    const offPedal = pianoInput.onPedal((pedal, on) => {
      if (pedal === "damper") pedals.setDamper(on).forEach(releaseNote);
      else if (pedal === "sostenuto") pedals.setSostenuto(on).forEach(releaseNote);
    });

    const unsub = useSettings.subscribe((s) => setVolume(s.volume));
    setVolume(useSettings.getState().volume);

    // tiếng đàn: cập nhật synth, và đàn thật nếu người dùng bật gửi
    let sent = "";
    const syncSound = () => {
      const piano = usePiano.getState();
      const { midiOutId, volume } = useSettings.getState();
      setSound(piano);
      if (!piano.sendToPiano || !midiOutId) {
        sent = "";
        return;
      }
      const program = voiceById(piano.voice).program;
      const reverb = piano.reverb === "off" ? 0 : piano.reverbDepth;
      const key = [midiOutId, program, volume, reverb, piano.chorus].join();
      if (key === sent) return;
      sent = key;
      const out = midiOut(midiOutId);
      out.program(program);
      out.control(7, volume);
      out.control(91, reverb);
      out.control(93, piano.chorus);
    };
    const unsubPiano = usePiano.subscribe(syncSound);
    const unsubOut = useSettings.subscribe(syncSound);
    syncSound();

    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      off();
      offPedal();
      unsub();
      unsubPiano();
      unsubOut();
      releaseAll();
    };
  }, []);
  return null;
}
