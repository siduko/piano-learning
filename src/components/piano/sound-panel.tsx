"use client";

import { useState } from "react";
import { Play, RotateCcw, Send, Square } from "lucide-react";
import { PianoKeyboard } from "@/components/piano-keyboard";
import { Segmented } from "@/components/segmented";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { useMetronome } from "@/lib/audio/metronome";
import { TEMPERAMENTS, type Temperament, type Touch } from "@/lib/audio/sound";
import { playNote, unlockAudio } from "@/lib/audio/synth";
import { voiceById, VOICES } from "@/lib/audio/voices";
import { usePressedKeys } from "@/lib/hooks";
import { useMidi } from "@/lib/input/midi";
import { pianoInput } from "@/lib/input/piano-input";
import { noteName, noteNameVi } from "@/lib/music/theory";
import { usePiano, type PianoSound, type ReverbType } from "@/lib/store/piano";
import { useSettings } from "@/lib/store/settings";
import { cn } from "@/lib/utils";

type Tab = "voice" | "effects" | "keys" | "pitch" | "metro" | "piano";

const TABS: { value: Tab; label: string }[] = [
  { value: "voice", label: "Tiếng đàn" },
  { value: "effects", label: "Hiệu ứng" },
  { value: "keys", label: "Phím" },
  { value: "pitch", label: "Cao độ" },
  { value: "metro", label: "Metronome" },
  { value: "piano", label: "Đàn thật" },
];
const GROUPS = [...new Set(VOICES.map((v) => v.group))];
const ROOTS = Array.from({ length: 12 }, (_, i) => i);
const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);
const pct = (n: number) => `${Math.round(n * 100)}%`;

/** Bảng điều khiển kiểu đàn piano điện: màn hình hiển thị và các nhóm chức năng. */
export function SoundPanel() {
  const p = usePiano();
  const [tab, setTab] = useState<Tab>("voice");
  const volume = useSettings((s) => s.volume);
  const setSettings = useSettings((s) => s.set);
  const pressed = usePressedKeys();

  const preview = () => {
    void unlockAudio().then(() => [60, 64, 67, 72].forEach((m, i) => playNote(m, 85, performance.now() + i * 140, 0.9)));
  };

  return (
    <div className="space-y-4 p-4">
      {/* màn hình của đàn */}
      <div className="flex flex-wrap items-end gap-3 rounded-lg bg-bed p-4 text-white">
        <div className="min-w-0 flex-1 basis-56 font-mono" aria-live="polite">
          <p className="text-[11px] uppercase tracking-widest text-emerald-300/80">Tiếng đang chọn</p>
          <p className="truncate text-2xl font-bold text-emerald-300">
            {voiceById(p.voice).name}
            {p.layer ? ` + ${voiceById(p.layerVoice).name}` : ""}
          </p>
          <p className="text-xs text-emerald-300/80">
            {p.split ? `Chia: ${voiceById(p.splitVoice).name} dưới ${noteName(p.splitPoint, 0)} · ` : ""}
            Chuyển giọng {signed(p.transpose)} · Quãng tám {signed(p.octave)} · La = {p.a4} Hz
          </p>
        </div>
        <label className="flex w-40 flex-col gap-2 text-xs">
          Âm lượng {pct(volume)}
          <Slider min={0} max={1} step={0.05} value={[volume]} onValueChange={(v) => setSettings({ volume: v[0] })} aria-label="Âm lượng" />
        </label>
        <Button variant="secondary" size="sm" onClick={preview}>
          <Play className="size-4" /> Nghe thử
        </Button>
      </div>

      <Segmented value={tab} onChange={setTab} size="sm" options={TABS} className="flex-wrap" />

      {tab === "voice" ? (
        <VoiceTab />
      ) : tab === "effects" ? (
        <EffectsTab />
      ) : tab === "keys" ? (
        <KeysTab />
      ) : tab === "pitch" ? (
        <PitchTab />
      ) : tab === "metro" ? (
        <MetroTab />
      ) : (
        <HardwareTab />
      )}

      <div onPointerDown={() => void unlockAudio()}>
        <PianoKeyboard
          lo={48}
          hi={72}
          height={90}
          labels="letter"
          pressed={pressed}
          onDown={(m) => pianoInput.noteOn(m, 90, "screen")}
          onUp={(m) => pianoInput.noteOff(m, "screen")}
        />
      </div>

      <Button variant="ghost" size="sm" onClick={() => confirm("Đưa mọi thiết lập tiếng đàn về mặc định?") && p.reset()}>
        <RotateCcw className="size-4" /> Khôi phục mặc định
      </Button>
    </div>
  );
}

/** Nút chọn tiếng có đèn báo, như trên mặt đàn. */
function VoiceButtons({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {GROUPS.map((g) => (
        <fieldset key={g}>
          <legend className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{g}</legend>
          <div className="grid grid-cols-2 gap-1.5">
            {VOICES.filter((v) => v.group === g).map((v) => (
              <button
                key={v.id}
                type="button"
                aria-pressed={v.id === value}
                onClick={() => onChange(v.id)}
                className={cn(
                  "flex items-center gap-2 rounded-md border bg-card px-2.5 py-2 text-left text-sm font-medium hover:bg-accent",
                  v.id === value && "border-foreground bg-accent",
                )}
              >
                <span className={cn("size-2 shrink-0 rounded-full", v.id === value ? "bg-good shadow-[0_0_6px_var(--good)]" : "bg-muted-foreground/30")} />
                {v.name}
              </button>
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  );
}

function VoiceSelect({ label, value, onChange }: { label: string; value: string; onChange: (id: string) => void }) {
  return (
    <Row label={label}>
      <select className="rounded-md border bg-background px-2 py-1.5 text-sm" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
        {VOICES.map((v) => (
          <option key={v.id} value={v.id}>
            {v.name}
          </option>
        ))}
      </select>
    </Row>
  );
}

function VoiceTab() {
  const p = usePiano();
  return (
    <div className="space-y-4">
      <VoiceButtons value={p.voice} onChange={(voice) => p.set({ voice })} />
      <Row label="Ghép hai tiếng (Dual)" hint="Mỗi phím phát thêm một tiếng thứ hai.">
        <Switch checked={p.layer} onCheckedChange={(layer) => p.set({ layer })} aria-label="Ghép hai tiếng" />
      </Row>
      {p.layer ? (
        <>
          <VoiceSelect label="Tiếng ghép" value={p.layerVoice} onChange={(layerVoice) => p.set({ layerVoice })} />
          <Fader name="layerBalance" label="Độ lớn tiếng ghép" min={0} max={1} step={0.05} format={pct} />
        </>
      ) : null}
      <Row label="Chia bàn phím (Split)" hint="Tay trái một tiếng, tay phải một tiếng.">
        <Switch checked={p.split} onCheckedChange={(split) => p.set({ split })} aria-label="Chia bàn phím" />
      </Row>
      {p.split ? (
        <>
          <VoiceSelect label="Tiếng tay trái" value={p.splitVoice} onChange={(splitVoice) => p.set({ splitVoice })} />
          <Fader name="splitPoint" label="Điểm chia" min={36} max={84} step={1} format={(m) => noteName(m, 0)} />
        </>
      ) : null}
    </div>
  );
}

function EffectsTab() {
  const p = usePiano();
  return (
    <div className="space-y-4">
      <Row label="Vang (Reverb)">
        <Segmented<ReverbType>
          size="sm"
          className="flex-wrap"
          value={p.reverb}
          onChange={(reverb) => p.set({ reverb })}
          options={[
            { value: "off", label: "Tắt" },
            { value: "room", label: "Phòng" },
            { value: "stage", label: "Sân khấu" },
            { value: "hall", label: "Thính phòng" },
            { value: "church", label: "Nhà thờ" },
          ]}
        />
      </Row>
      <Fader name="reverbDepth" label="Độ vang" min={0} max={1} step={0.05} format={pct} />
      <Fader name="chorus" label="Chorus" min={0} max={1} step={0.05} format={pct} />
      <Fader name="tremolo" label="Tremolo" min={0} max={1} step={0.05} format={pct} />
      <Fader name="brilliance" label="Độ sáng" min={-1} max={1} step={0.1} format={(v) => signed(Math.round(v * 10))} />
      <Fader name="release" label="Độ ngân sau khi nhả phím" min={0.2} max={4} step={0.1} format={(v) => `×${v.toFixed(1)}`} />
      <Fader name="eqLow" label="EQ trầm" min={-12} max={12} step={1} format={(v) => `${signed(v)} dB`} />
      <Fader name="eqMid" label="EQ trung" min={-12} max={12} step={1} format={(v) => `${signed(v)} dB`} />
      <Fader name="eqHigh" label="EQ cao" min={-12} max={12} step={1} format={(v) => `${signed(v)} dB`} />
    </div>
  );
}

function KeysTab() {
  const p = usePiano();
  return (
    <div className="space-y-4">
      <Row label="Độ nhạy phím (Touch)" hint="Nhẹ: đánh khẽ đã to. Nặng: phải đánh mạnh. Cố định: mọi nốt to như nhau.">
        <Segmented<Touch>
          size="sm"
          value={p.touch}
          onChange={(touch) => p.set({ touch })}
          options={[
            { value: "soft", label: "Nhẹ" },
            { value: "medium", label: "Vừa" },
            { value: "hard", label: "Nặng" },
            { value: "fixed", label: "Cố định" },
          ]}
        />
      </Row>
      {p.touch === "fixed" ? <Fader name="fixedVelocity" label="Lực cố định" min={1} max={127} step={1} format={String} /> : null}
      <p className="text-sm text-muted-foreground">
        Ba pedal <b>Giảm · Giữ · Vang</b> nằm ngay dưới bàn phím ở màn hình đàn; pedal cắm vào đàn thật (CC64, 66, 67) cũng được nhận.
      </p>
    </div>
  );
}

function PitchTab() {
  const p = usePiano();
  return (
    <div className="space-y-4">
      <Fader name="transpose" label="Chuyển giọng (nửa cung)" min={-12} max={12} step={1} format={signed} />
      <Fader name="octave" label="Dịch quãng tám" min={-2} max={2} step={1} format={signed} />
      <Fader name="a4" label="Chuẩn âm La4" min={415} max={466} step={1} format={(v) => `${v} Hz`} />
      <Row label="Âm luật (Temperament)">
        <select
          className="rounded-md border bg-background px-2 py-1.5 text-sm"
          aria-label="Âm luật"
          value={p.temperament}
          onChange={(e) => p.set({ temperament: e.target.value as Temperament })}
        >
          {Object.entries(TEMPERAMENTS).map(([id, t]) => (
            <option key={id} value={id}>
              {t.name}
            </option>
          ))}
        </select>
      </Row>
      {p.temperament !== "equal" ? (
        <Row label="Nốt gốc của âm luật">
          <select
            className="rounded-md border bg-background px-2 py-1.5 text-sm"
            aria-label="Nốt gốc của âm luật"
            value={p.temperamentRoot}
            onChange={(e) => p.set({ temperamentRoot: Number(e.target.value) })}
          >
            {ROOTS.map((r) => (
              <option key={r} value={r}>
                {noteNameVi(60 + r)}
              </option>
            ))}
          </select>
        </Row>
      ) : null}
      <p className="text-sm text-muted-foreground">Các mục này chỉ đổi âm thanh phát ra, không đổi cách chấm điểm.</p>
    </div>
  );
}

function MetroTab() {
  const vol = useSettings((s) => s.metronomeVolume);
  const setSettings = useSettings((s) => s.set);
  const { running, toggle } = useMetronome();
  return (
    <div className="space-y-4">
      <Fader name="metroBpm" label="Tốc độ" min={30} max={240} step={1} format={(v) => `♩=${v}`} />
      <Fader name="metroBeats" label="Số phách mỗi ô" min={1} max={12} step={1} format={String} />
      <Row label={`Âm lượng ${pct(vol)}`}>
        <Slider className="w-56" min={0} max={1} step={0.05} value={[vol]} onValueChange={(v) => setSettings({ metronomeVolume: v[0] })} aria-label="Âm lượng metronome" />
      </Row>
      <Button onClick={toggle}>
        {running ? <Square className="size-4" /> : <Play className="size-4" />}
        {running ? "Dừng metronome" : "Chạy metronome"}
      </Button>
    </div>
  );
}

function HardwareTab() {
  const p = usePiano();
  const { soundOnInput, midiOutId, set } = useSettings();
  const outputs = useMidi((m) => m.outputs);
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Tiếng chọn ở đây là của ứng dụng. Đàn thật (như Yamaha P-45) vẫn phát tiếng riêng của nó; muốn nghe tiếng trong ứng dụng khi đánh đàn thật thì bật mục
        dưới và vặn nhỏ âm lượng đàn.
      </p>
      <Row label="Phát cả nốt đánh từ đàn thật">
        <Switch checked={soundOnInput === "on"} onCheckedChange={(v) => set({ soundOnInput: v ? "on" : "auto" })} aria-label="Phát cả nốt đánh từ đàn thật" />
      </Row>
      <Row label="Cổng ra MIDI" hint={outputs.length ? undefined : "Cần kết nối đàn để có cổng ra."}>
        <select
          className="rounded-md border bg-background px-2 py-1.5 text-sm"
          aria-label="Cổng ra MIDI"
          value={midiOutId}
          disabled={!outputs.length}
          onChange={(e) => set({ midiOutId: e.target.value })}
        >
          <option value="">— chọn —</option>
          {outputs.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
            </option>
          ))}
        </select>
      </Row>
      <Row label="Gửi tiếng, âm lượng, vang, chorus sang đàn" hint="Theo chuẩn General MIDI. Đàn nào không hỗ trợ lệnh nào thì bỏ qua lệnh đó.">
        <div className="flex items-center gap-2">
          <Send className="size-4 text-muted-foreground" />
          <Switch
            checked={p.sendToPiano}
            disabled={!outputs.length || !midiOutId}
            onCheckedChange={(sendToPiano) => p.set({ sendToPiano })}
            aria-label="Gửi thiết lập sang đàn"
          />
        </div>
      </Row>
    </div>
  );
}

type NumKey = { [K in keyof PianoSound]: PianoSound[K] extends number ? K : never }[keyof PianoSound];

function Fader({ name, label, min, max, step, format }: { name: NumKey; label: string; min: number; max: number; step: number; format: (v: number) => string }) {
  const value = usePiano((s) => s[name]);
  const set = usePiano((s) => s.set);
  return (
    <Row label={label}>
      <div className="flex items-center gap-3">
        <Slider className="w-44 sm:w-56" min={min} max={max} step={step} value={[value]} onValueChange={(v) => set({ [name]: v[0] })} aria-label={label} />
        <span className="w-16 rounded bg-bed px-1.5 py-0.5 text-right font-mono text-xs text-emerald-300">{format(value)}</span>
      </div>
    </Row>
  );
}

function Row({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="max-w-sm">
        <p className="text-sm font-medium">{label}</p>
        {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      </div>
      {children}
    </div>
  );
}
