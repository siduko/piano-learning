"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { forceUpdate, useUpdates } from "@/lib/store/updates";

export async function runForceUpdate() {
  try {
    await forceUpdate();
  } catch {
    toast.error("Cần có mạng để cập nhật.");
  }
}

/** Kiểm tra khi mở app và khi quay lại tab; hiện popup mời hoặc bắt buộc cập nhật. */
export function UpdatePopups() {
  const { status, remote, dismissed, check, dismiss } = useUpdates();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void check();
    const onVisible = () => document.visibilityState === "visible" && void check();
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [check]);

  const forced = status === "forced";
  const open = forced || (status === "available" && remote?.build !== dismissed);
  const update = async () => {
    setBusy(true);
    await runForceUpdate();
    setBusy(false);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && !forced && dismiss()}>
      <DialogContent
        showCloseButton={!forced}
        onEscapeKeyDown={(e) => forced && e.preventDefault()}
        onPointerDownOutside={(e) => forced && e.preventDefault()}
        className="z-[70]"
      >
        <DialogHeader>
          <DialogTitle>{forced ? "Cần cập nhật để dùng tiếp" : `Có phiên bản mới ${remote?.version ?? ""}`}</DialogTitle>
          <DialogDescription>Tiến độ, cài đặt và bản nhạc của bạn được giữ nguyên.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          {!forced ? (
            <Button variant="outline" onClick={dismiss}>
              Để sau
            </Button>
          ) : null}
          <Button onClick={update} disabled={busy}>
            {busy ? "Đang cập nhật…" : "Cập nhật"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
