"use client";

import { useState } from "react";
import { Maximize2, Minimize2, X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { Dialog, DialogOverlay, DialogPortal } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface Props {
  title: string;
  icon: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
}

/** Cửa sổ ứng dụng: kéo bằng thanh tiêu đề, phóng to; màn hẹp thì toàn màn hình. */
export function AppWindow({ title, icon, onClose, children }: Props) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [max, setMax] = useState(false);

  const drag = (e: React.PointerEvent) => {
    if (max || (e.target as HTMLElement).closest("button") || !window.matchMedia("(min-width: 1024px)").matches) return;
    const from = { x: e.clientX - pos.x, y: e.clientY - pos.y };
    // giữ thanh tiêu đề trong màn hình để còn kéo lại được
    const limit = (v: number, m: number) => Math.max(-m, Math.min(m, v));
    const move = (ev: PointerEvent) =>
      setPos({ x: limit(ev.clientX - from.x, window.innerWidth / 2), y: limit(ev.clientY - from.y, window.innerHeight * 0.4) });
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogPortal>
        <DialogOverlay className="bg-black/40" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className={cn(
            "app-window fixed inset-0 z-50 flex flex-col overflow-hidden border bg-background shadow-2xl outline-none",
            !max && "lg:inset-auto lg:left-1/2 lg:top-1/2 lg:h-[80dvh] lg:w-[52rem] lg:-translate-x-1/2 lg:-translate-y-1/2 lg:rounded-xl",
          )}
          style={max ? undefined : { marginLeft: pos.x, marginTop: pos.y }}
        >
          <div onPointerDown={drag} className="window-bar flex select-none items-center gap-2 border-b bg-secondary px-3 py-1.5 lg:cursor-move">
            {icon}
            <DialogPrimitive.Title className="mr-auto text-sm font-semibold">{title}</DialogPrimitive.Title>
            <button
              type="button"
              className="hidden rounded p-2 hover:bg-black/10 lg:block"
              aria-label={max ? "Thu nhỏ" : "Phóng to"}
              onClick={() => setMax((m) => !m)}
            >
              {max ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
            </button>
            <DialogPrimitive.Close className="rounded p-2 hover:bg-black/10" aria-label="Đóng">
              <X className="size-4" />
            </DialogPrimitive.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
