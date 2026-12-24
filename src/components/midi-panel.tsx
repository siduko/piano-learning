"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { AlertTriangle, CheckCircle2, Cable, Usb, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useMidi, isLikelyYamaha } from "@/lib/input/midi";
import { pianoInput } from "@/lib/input/piano-input";
import { noteName } from "@/lib/music/theory";

const noSubscribe = () => () => {};
const hasWebMidi = () => "requestMIDIAccess" in navigator;
// lúc dựng tĩnh coi như có hỗ trợ: Node cũng có `navigator` nhưng không có Web MIDI
const assumeWebMidi = () => true;

export function MidiPanel() {
  const { status, error, inputs, outputs, connect } = useMidi();
  const [last, setLast] = useState<string>("");

  useEffect(
    () =>
      pianoInput.subscribe((e) => {
        if (e.type === "on" && e.source === "midi") setLast(`${noteName(e.midi, 0)} · vel ${e.velocity}`);
      }),
    [],
  );

  const supported = useSyncExternalStore(noSubscribe, hasWebMidi, assumeWebMidi);

  return (
    <div className="space-y-4 text-sm">
      {status === "unsupported" || !supported ? (
        <div className="flex gap-3 rounded-lg border border-warn/50 bg-warn/10 p-3">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-warn" />
          <div className="space-y-1">
            <p className="font-medium">Trình duyệt này không hỗ trợ Web MIDI</p>
            <p className="text-muted-foreground">
              Dùng <b>Chrome / Edge</b> trên Android, Windows, macOS, ChromeOS. Trên <b>iPad/iPhone</b>, Safari chưa hỗ
              trợ Web MIDI — cài trình duyệt <b>Bluefy</b> hoặc <b>Web MIDI Browser</b> từ App Store rồi mở lại trang này.
              Trong lúc đó bạn vẫn có thể chơi bằng bàn phím trên màn hình.
            </p>
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => connect()} disabled={status === "requesting"}>
          <Usb className="size-4" />
          {status === "ready" ? "Quét lại thiết bị" : "Kết nối đàn MIDI"}
        </Button>
        {status === "ready" && inputs.length === 0 ? (
          <Badge variant="outline">Chưa thấy thiết bị — cắm cáp USB và bật đàn</Badge>
        ) : null}
        {status === "denied" ? <Badge variant="destructive">Bị từ chối quyền MIDI</Badge> : null}
        {status === "error" ? <Badge variant="destructive">Lỗi: {error}</Badge> : null}
      </div>

      {status === "denied" ? (
        <div role="alert" className="flex gap-3 rounded-lg border border-warn/50 bg-warn/10 p-3">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-warn" />
          <div className="space-y-1">
            <p className="font-medium">Trình duyệt đang chặn quyền MIDI của trang này</p>
            <p className="text-muted-foreground">
              Bấm lại nút sẽ không hiện hộp hỏi quyền. Hãy mở lại quyền: chạm biểu tượng bên trái thanh địa chỉ →{" "}
              <b>Quyền</b> → <b>Thiết bị MIDI</b> → <b>Cho phép</b> (hoặc <b>Đặt lại quyền</b>), rồi tải lại trang.
            </p>
            <p className="text-muted-foreground">
              Không thấy mục đó: vào menu <b>⋮</b> của Chrome → <b>Cài đặt</b> → <b>Cài đặt trang web</b> →{" "}
              <b>Thiết bị MIDI</b>, rồi bỏ chặn trang này.
            </p>
          </div>
        </div>
      ) : null}

      {status === "ready" ? (
        <div className="space-y-2">
          <p className="font-medium">Thiết bị đầu vào</p>
          {inputs.length === 0 ? (
            <p className="text-muted-foreground">Không có.</p>
          ) : (
            <ul className="space-y-1">
              {inputs.map((i) => (
                <li key={i.id} className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 text-good" />
                  <span>{i.name}</span>
                  {isLikelyYamaha(i.name) ? <Badge>Yamaha</Badge> : null}
                </li>
              ))}
            </ul>
          )}
          <p className="text-muted-foreground">
            Thử bấm một phím trên đàn: <b className="text-foreground">{last || "chưa nhận được nốt nào"}</b>
          </p>
          {outputs.length > 0 ? (
            <p className="text-muted-foreground">
              Cổng ra: {outputs.map((o) => o.name).join(", ")} (dùng để phát bản mẫu qua loa của đàn).
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="space-y-2 rounded-lg border bg-muted/40 p-3">
        <p className="flex items-center gap-2 font-medium">
          <Cable className="size-4" /> Nối Yamaha P-45 với tablet / điện thoại
        </p>
        <ol className="list-decimal space-y-1 pl-5 text-muted-foreground">
          <li>
            Dùng cáp <b>USB-B → USB-A</b> (loại cáp máy in) cắm vào cổng <b>USB TO HOST</b> phía sau đàn.
          </li>
          <li>
            <b>Android:</b> thêm bộ chuyển <b>OTG</b> (USB-A cái → USB-C/micro-USB) hoặc dùng cáp <b>USB-B → USB-C</b>{" "}
            trực tiếp. Mở bằng <b>Chrome</b>.
          </li>
          <li>
            <b>iPad (cổng USB-C):</b> cáp USB-B → USB-C. <b>iPad/iPhone Lightning:</b> Lightning-to-USB Camera Adapter.
            Mở trong <b>Bluefy</b> hoặc <b>Web MIDI Browser</b> (Safari không hỗ trợ).
          </li>
          <li>Bật đàn, nhấn nút <b>Kết nối đàn MIDI</b> ở trên và cho phép quyền truy cập MIDI.</li>
          <li>
            P-45 vẫn phát tiếng bằng loa của nó; ứng dụng mặc định <b>không</b> phát tiếng chồng khi nhận nốt từ đàn (đổi
            trong Cài đặt).
          </li>
        </ol>
        <p className="flex items-start gap-2 text-xs text-muted-foreground">
          <Smartphone className="mt-0.5 size-3.5 shrink-0" />
          Không có đàn bên cạnh? Dùng bàn phím trên màn hình, hoặc bàn phím máy tính (A S D F G H J = Đô Rê Mi…, hàng W E T
          Y U = phím đen).
        </p>
      </div>
    </div>
  );
}
