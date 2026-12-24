"use client";

import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { pieceMeasureLen } from "@/lib/music/piece-utils";
import type { Piece } from "@/lib/music/types";
import { cursorPosition, renderSheet, type SheetLayout } from "@/lib/notation/render";

export interface SheetHandle {
  setBeat: (beat: number, follow: boolean) => void;
}

interface Props {
  piece: Piece;
  ref?: React.Ref<SheetHandle>;
  className?: string;
  /** ô nhịp (0-based) được chọn để lặp */
  loop?: { from: number; to: number } | null;
  onMeasureClick?: (m: number) => void;
  /** điểm (0-100) từng ô nhịp sau khi chơi */
  scores?: Map<number, number>;
  /** hiển thị tĩnh (không con trỏ / cuộn) */
  compact?: boolean;
}

export function SheetMusic({ piece, ref, className, loop, onMeasureClick, scores, compact }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const layoutRef = useRef<SheetLayout | null>(null);
  const [layout, setLayout] = useState<SheetLayout | null>(null);
  const [width, setWidth] = useState(0);
  const lastSystem = useRef(-1);
  const [error, setError] = useState<string | null>(null);

  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const measure = () => setWidth(Math.floor(el.clientWidth));
    measure();
    const ro = new ResizeObserver(() => {
      const w = Math.floor(el.clientWidth);
      setWidth((prev) => (Math.abs(prev - w) > 4 ? w : prev));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!host.current || width < 200) return;
    try {
      const l = renderSheet(host.current, piece, width);
      layoutRef.current = l;
      setLayout(l);
      setError(null);
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : "Không vẽ được bản nhạc");
    }
  }, [piece, width]);

  useImperativeHandle(ref, () => ({
    setBeat(beat, follow) {
      const l = layoutRef.current;
      const c = cursor.current;
      const sc = scroller.current;
      if (!l || !c || !sc) return;
      const pos = cursorPosition(l, beat, pieceMeasureLen(piece));
      if (!pos) return;
      c.style.display = "block";
      c.style.transform = `translate(${pos.x}px, ${pos.system.top}px)`;
      c.style.height = `${pos.system.bottom - pos.system.top}px`;
      if (follow && lastSystem.current !== pos.system.top) {
        lastSystem.current = pos.system.top;
        // chừa lề trên, nhưng không đẩy đáy dòng nhạc ra ngoài khung
        const spare = Math.max(0, sc.clientHeight - (pos.system.bottom - pos.system.top));
        const target = Math.max(0, pos.system.top - Math.min(sc.clientHeight * 0.18, spare));
        sc.scrollTo({ top: target, behavior: "smooth" });
      }
    },
  }));

  // khung hẹp vẫn phải thấy trọn một dòng nhạc (cả khuông tay trái); nơi nào có nội dung
  // khác bên dưới thì đặt --sheet-cap để bản nhạc không chiếm hết chỗ
  const minHeight = layout && !compact ? `min(${layout.systems[0].bottom + 8}px, var(--sheet-cap, 100%))` : undefined;

  return (
    <div ref={scroller} style={{ minHeight }} className={cn("sheet relative overflow-y-auto overflow-x-hidden", className)}>
      <div className="relative text-foreground" style={{ minHeight: layout?.height }}>
        <div ref={host} />
        {layout && !compact ? (
          <>
            {layout.measures.map((m) => {
              const sys = layout.systems[m.system];
              const sc = scores?.get(m.index);
              const inLoop = loop && m.index >= loop.from && m.index <= loop.to;
              return (
                <button
                  key={m.index}
                  type="button"
                  aria-label={`Ô nhịp ${m.index + 1}`}
                  onClick={() => onMeasureClick?.(m.index)}
                  className={cn(
                    "absolute rounded-sm transition-colors",
                    onMeasureClick ? "hover:bg-primary/10" : "pointer-events-none",
                    inLoop && "bg-primary/15 ring-1 ring-primary/50",
                  )}
                  style={{
                    left: m.x0,
                    width: m.x1 - m.x0,
                    top: sys.top,
                    height: sys.bottom - sys.top,
                    backgroundColor:
                      sc === undefined
                        ? undefined
                        : sc >= 85
                          ? "oklch(0.72 0.18 150 / 0.22)"
                          : sc >= 60
                            ? "oklch(0.8 0.16 85 / 0.25)"
                            : "oklch(0.62 0.23 25 / 0.25)",
                  }}
                >
                  <span className="absolute -top-0.5 left-1 text-[9px] font-medium text-muted-foreground">
                    {m.index + 1}
                  </span>
                </button>
              );
            })}
            <div
              ref={cursor}
              className="pointer-events-none absolute left-0 top-0 hidden w-[3px] rounded bg-ring/80"
            />
          </>
        ) : null}
        {error ? <p className="p-4 text-sm text-destructive">{error}</p> : null}
      </div>
    </div>
  );
}
