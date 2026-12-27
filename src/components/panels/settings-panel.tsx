"use client";

import { useRef, useSyncExternalStore } from "react";
import { Database, Download, Monitor, Palette, Piano, RefreshCw, RotateCcw, Target, Upload, Volume2 } from "lucide-react";
import { Tabs } from "radix-ui";
import { toast } from "sonner";
import { runForceUpdate } from "@/components/app/update-popups";
import { useEffectsOn } from "@/components/fx-canvas";
import { MidiPanel } from "@/components/midi-panel";
import { ThemePicker } from "@/components/panels/theme-picker";
import { Segmented } from "@/components/segmented";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { blip, unlockAudio } from "@/lib/audio/synth";
import { midiOut, useMidi } from "@/lib/input/midi";
import { useInsights } from "@/lib/store/insights";
import { usePiano } from "@/lib/store/piano";
import { useProgress } from "@/lib/store/progress";
import { useSettings } from "@/lib/store/settings";
import { APP_VERSION, CAN_UPDATE, useUpdates } from "@/lib/store/updates";

const noSubscribe = () => () => {};
const hasWakeLock = () => "wakeLock" in navigator;
const TABS = [
  { id: "midi", label: "Kết nối đàn", icon: Piano },
  { id: "sound", label: "Âm thanh", icon: Volume2 },
  { id: "display", label: "Hiển thị", icon: Monitor },
  { id: "theme", label: "Theme", icon: Palette },
  { id: "practice", label: "Luyện tập", icon: Target },
  { id: "data", label: "Dữ liệu", icon: Database },
];

// lúc dựng tĩnh coi như có hỗ trợ (xem midi-panel)
const assumeWakeLock = () => true;

export function SettingsPanel() {
  const s = useSettings();
  const effects = useEffectsOn();
  const canKeepAwake = useSyncExternalStore(noSubscribe, hasWakeLock, assumeWakeLock);
  const outputs = useMidi((m) => m.outputs);
  const fileRef = useRef<HTMLInputElement>(null);

  const exportData = () => {
    const data = { settings: { ...s, set: undefined, reset: undefined }, progress: useProgress.getState(), insights: useInsights.getState(), piano: usePiano.getState() };
    const blob = new Blob([JSON.stringify(data, (k, v) => (typeof v === "function" ? undefined : v), 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "piano-hoc-backup.json";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importData = async (f: File) => {
    try {
      const d = JSON.parse(await f.text());
      if (d.progress) useProgress.setState(d.progress);
      if (d.settings) useSettings.setState(d.settings);
      if (d.insights) useInsights.setState(d.insights);
      if (d.piano) usePiano.setState(d.piano);
      toast.success("Đã khôi phục dữ liệu");
    } catch {
      toast.error("File sao lưu không hợp lệ");
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-6">
      <h1 className="text-3xl font-bold">Cài đặt</h1>

      <Tabs.Root defaultValue="midi" orientation="vertical" className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <Tabs.List aria-label="Nhóm cài đặt" className="flex shrink-0 gap-1 overflow-x-auto sm:sticky sm:top-4 sm:w-40 sm:flex-col">
          {TABS.map(({ id, label, icon: Icon }) => (
            <Tabs.Trigger
              key={id}
              value={id}
              className="flex h-10 shrink-0 items-center gap-2 rounded-md px-3 text-sm font-medium whitespace-nowrap hover:bg-accent data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <Icon className="size-4" />
              {label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        <div className="min-w-0 flex-1">
          <Tabs.Content value="midi" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Kết nối đàn (Yamaha P-45)</CardTitle>
              <CardDescription>Web MIDI qua cáp USB — không cần cài driver trên Android/ChromeOS/macOS; Windows dùng driver USB-MIDI chuẩn.</CardDescription>
            </CardHeader>
            <CardContent>
              <MidiPanel />
            </CardContent>
          </Card>
          </Tabs.Content>
          <Tabs.Content value="sound" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Âm thanh</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <Row label="Âm lượng ứng dụng">
                <Slider className="w-48" min={0} max={1} step={0.05} value={[s.volume]} onValueChange={(v) => s.set({ volume: v[0] })} />
              </Row>
              <Row label="Âm lượng metronome">
                <Slider className="w-48" min={0} max={1} step={0.05} value={[s.metronomeVolume]} onValueChange={(v) => s.set({ metronomeVolume: v[0] })} />
              </Row>
              <Row label="Phát tiếng piano của ứng dụng khi bấm phím" hint="Tự động: chỉ phát khi bấm phím trên màn hình/bàn phím máy tính (đàn thật đã có loa).">
                <Segmented
                  value={s.soundOnInput}
                  onChange={(v) => s.set({ soundOnInput: v })}
                  options={[
                    { value: "auto", label: "Tự động" },
                    { value: "on", label: "Luôn bật" },
                    { value: "off", label: "Tắt" },
                  ]}
                />
              </Row>
              <Row label="Gửi bản mẫu ra loa của đàn (MIDI OUT)" hint={outputs.length ? "Chọn cổng ra của đàn bên dưới." : "Cần kết nối đàn để có cổng ra."}>
                <div className="flex items-center gap-2">
                  <Switch checked={s.demoToPiano} onCheckedChange={(v) => s.set({ demoToPiano: v })} disabled={!outputs.length} />
                  <select
                    className="rounded-md border bg-background px-2 py-1 text-sm"
                    value={s.midiOutId}
                    disabled={!outputs.length}
                    onChange={(e) => s.set({ midiOutId: e.target.value })}
                  >
                    <option value="">— chọn —</option>
                    {outputs.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name}
                      </option>
                    ))}
                  </select>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={!s.midiOutId}
                    onClick={() => {
                      const o = midiOut(s.midiOutId);
                      o.on(60, 80);
                      setTimeout(() => o.off(60), 400);
                    }}
                  >
                    Thử
                  </Button>
                </div>
              </Row>
              <Button size="sm" variant="outline" onClick={async () => { await unlockAudio(); blip("done"); }}>
                Thử âm thanh
              </Button>
            </CardContent>
          </Card>
          </Tabs.Content>
          <Tabs.Content value="display" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Hiển thị</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <Row label="Giao diện">
                <Segmented
                  value={s.theme}
                  onChange={(v) => s.set({ theme: v })}
                  options={[
                    { value: "system", label: "Theo hệ thống" },
                    { value: "light", label: "Sáng" },
                    { value: "dark", label: "Tối" },
                  ]}
                />
              </Row>
              <Row
                label="Giữ màn hình sáng"
                hint={canKeepAwake ? "Màn hình không tự tắt khi đang mở ứng dụng, kể cả lúc bạn chỉ chơi trên đàn." : "Trình duyệt này không hỗ trợ. Hãy tăng thời gian tắt màn hình trong cài đặt của máy."}
              >
                <Switch aria-label="Giữ màn hình sáng" checked={canKeepAwake && s.keepAwake} onCheckedChange={(v) => s.set({ keepAwake: v })} disabled={!canKeepAwake} />
              </Row>
              <Row label="Hiệu ứng khi tập" hint="Tia sáng, combo, pháo giấy. Chỉ là hình ảnh. Mặc định tắt nếu máy bạn bật giảm chuyển động.">
                <Switch checked={effects} onCheckedChange={(v) => s.set({ effects: v })} />
              </Row>
            </CardContent>
          </Card>
          </Tabs.Content>
          <Tabs.Content value="theme" className="space-y-4">
          <ThemePicker />
          </Tabs.Content>
          <Tabs.Content value="practice" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Khi luyện tập</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <Row label="Nhãn trên phím">
                <Segmented
                  value={s.noteLabels}
                  onChange={(v) => s.set({ noteLabels: v })}
                  options={[
                    { value: "none", label: "Chỉ Đô" },
                    { value: "letter", label: "C D E" },
                    { value: "solfege", label: "Đô Rê Mi" },
                  ]}
                />
              </Row>
              <Row label="Bản đồ 88 phím" hint="Dải đàn thu nhỏ phía trên bàn phím, chỉ vị trí phím cần bấm trên đàn thật.">
                <Switch aria-label="Bản đồ 88 phím" checked={s.keyMap} onCheckedChange={(v) => s.set({ keyMap: v })} />
              </Row>
              <Row label="Phạm vi bàn phím" hint="Tự động sẽ ôm sát bản nhạc. Chọn 88 nếu bạn muốn giống đàn thật.">
                <Segmented
                  value={String(s.keyboardRange)}
                  onChange={(v) => s.set({ keyboardRange: v === "auto" ? "auto" : (Number(v) as 49 | 61 | 88) })}
                  options={[
                    { value: "auto", label: "Tự động" },
                    { value: "49", label: "49" },
                    { value: "61", label: "61" },
                    { value: "88", label: "88" },
                  ]}
                />
              </Row>
              <Row label="Hiện số ngón tay">
                <Switch checked={s.showFingers} onCheckedChange={(v) => s.set({ showFingers: v })} />
              </Row>
              <Row label={`Mục tiêu mỗi ngày: ${s.dailyGoalMin} phút`}>
                <Slider className="w-48" min={5} max={60} step={5} value={[s.dailyGoalMin]} onValueChange={(v) => s.set({ dailyGoalMin: v[0] })} />
              </Row>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Hiệu chỉnh độ trễ</CardTitle>
              <CardDescription>
                Nếu báo cáo luôn cho thấy bạn “trễ” hoặc “sớm” đều đặn, hãy bù ở đây. Dương = thiết bị trễ → ứng dụng trừ bớt khi chấm.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Row label={`Bù ${s.latencyMs} ms`}>
                <Slider className="w-56" min={-150} max={250} step={5} value={[s.latencyMs]} onValueChange={(v) => s.set({ latencyMs: v[0] })} />
              </Row>
            </CardContent>
          </Card>
          </Tabs.Content>
          <Tabs.Content value="data" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Dữ liệu</CardTitle>
              <CardDescription>Tiến độ và cài đặt lưu trong trình duyệt của bạn. Bản nhạc nhập vào lưu ở IndexedDB.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={exportData}>
                <Download className="size-4" /> Sao lưu
              </Button>
              <Button variant="outline" onClick={() => fileRef.current?.click()}>
                <Upload className="size-4" /> Khôi phục
              </Button>
              <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={(e) => e.target.files?.[0] && importData(e.target.files[0])} />
              <Button
                variant="destructive"
                onClick={() => {
                  if (confirm("Xoá toàn bộ tiến độ luyện tập?")) {
                    useProgress.getState().reset();
                    useInsights.getState().reset();
                    toast("Đã xoá tiến độ");
                  }
                }}
              >
                <RotateCcw className="size-4" /> Xoá tiến độ
              </Button>
            </CardContent>
          </Card>
          <VersionCard />
          </Tabs.Content>
        </div>
      </Tabs.Root>
    </div>
  );
}

function VersionCard() {
  const { status, remote, check } = useUpdates();
  const text = !CAN_UPDATE
    ? "Bản đang phát triển, không kiểm tra cập nhật."
    : status === "latest"
      ? "Bạn đang dùng bản mới nhất."
      : status === "available" || status === "forced"
        ? `Có bản mới ${remote?.version ?? ""}.`
        : "";
  return (
    <Card>
      <CardHeader>
        <CardTitle>Phiên bản {APP_VERSION}</CardTitle>
        <CardDescription aria-live="polite">{text}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          disabled={!CAN_UPDATE || status === "checking"}
          onClick={async () => {
            if (!(await check())) toast.error("Không kiểm tra được. Hãy thử lại khi có mạng.");
          }}
        >
          <RefreshCw className="size-4" /> Kiểm tra cập nhật
        </Button>
        <Button
          variant="outline"
          disabled={!CAN_UPDATE}
          onClick={() => confirm("Xoá bộ nhớ đệm và tải lại ứng dụng? Tiến độ và bản nhạc được giữ nguyên.") && void runForceUpdate()}
        >
          Cập nhật ngay
        </Button>
      </CardContent>
    </Card>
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
