"use client";

import { useEffect, useImperativeHandle, useRef } from "react";
import { layoutKeyboard } from "@/lib/music/keyboard-layout";
import type { PracticeEngine } from "@/lib/engine/practice-engine";

export interface FallingHandle {
  draw: (beat: number) => void;
}

interface Props {
  engine: PracticeEngine;
  lo: number;
  hi: number;
  ref?: React.Ref<FallingHandle>;
  className?: string;
  /** các lần bấm của lượt tốt nhất, [beat, midi] */
  ghost?: [number, number][];
}

export function FallingNotes({ engine, lo, hi, ref, className, ghost }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const size = useRef({ w: 0, h: 0, dpr: 1 });
  const shown = useRef<number | null>(null);

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const ro = new ResizeObserver(() => {
      const r = c.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      size.current = { w: r.width, h: r.height, dpr };
      c.width = Math.round(r.width * dpr);
      c.height = Math.round(r.height * dpr);
    });
    ro.observe(c);
    return () => ro.disconnect();
  }, []);

  useImperativeHandle(ref, () => ({
    draw(target: number) {
      const c = canvas.current;
      const ctx = c?.getContext("2d");
      if (!c || !ctx) return;
      const { w, h, dpr } = size.current;
      if (!w || !h) return;
      // làm mượt khi ở chế độ "học từng nốt"
      let beat = target;
      if (engine.isWait) {
        const cur = shown.current ?? target;
        beat = Math.abs(target - cur) < 0.002 ? target : cur + (target - cur) * 0.22;
        shown.current = beat;
      } else shown.current = null;

      // canvas không đọc được biến CSS, lấy giá trị theo giao diện hiện tại
      const css = getComputedStyle(c);
      const colors = { right: css.getPropertyValue("--hand-right"), left: css.getPropertyValue("--hand-left") };

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const kb = layoutKeyboard(lo, hi);
      const visible = Math.max(4, Math.min(12, 3.4 / engine.spb));
      const px = h / visible;
      const y = (b: number) => h - (b - beat) * px;

      // đường kẻ ô nhịp
      const mlen = (engine.cfg.piece.timeSig[0] * 4) / engine.cfg.piece.timeSig[1];
      ctx.strokeStyle = "rgba(128,128,160,0.18)";
      ctx.lineWidth = 1;
      const firstM = Math.floor(Math.max(0, beat) / mlen);
      for (let m = firstM; m * mlen < beat + visible + mlen; m++) {
        const yy = y(m * mlen);
        if (yy < -2 || yy > h + 2) continue;
        ctx.beginPath();
        ctx.moveTo(0, yy);
        ctx.lineTo(w, yy);
        ctx.stroke();
      }
      // đường phân quãng tám (Đô)
      ctx.strokeStyle = "rgba(128,128,160,0.12)";
      for (const k of kb.keys) {
        if (!k.black && k.midi % 12 === 0) {
          const x = (k.left / 100) * w;
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
      }

      const notes = engine.notes;
      for (let i = 0; i < notes.length; i++) {
        const n = notes[i];
        if (n.start > beat + visible + 0.5) break;
        if (n.start + n.dur < beat - 0.5) continue;
        const g = kb.byMidi.get(n.midi);
        if (!g) continue;
        const gap = g.black ? 1 : 2;
        const x = (g.left / 100) * w + gap;
        const nw = Math.max(3, (g.width / 100) * w - gap * 2);
        const yb = y(n.start);
        const yt = y(n.start + n.dur);
        const nh = Math.max(6, yb - yt - 2);
        const top = yb - nh - 1;
        const res = engine.results.get(i);
        let fill = colors[n.hand];
        let alpha = 0.95;
        if (res === "miss") {
          fill = "#8b8b99";
          alpha = 0.45;
        } else if (res) {
          fill = res === "ok" ? "#f6c945" : "#4ade80";
        }
        ctx.globalAlpha = alpha;
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.roundRect(x, top, nw, nh, Math.min(6, nw / 2));
        ctx.fill();
        if (g.black) {
          ctx.strokeStyle = "rgba(0,0,0,0.5)";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        if (n.finger && nw > 14 && nh > 14) {
          ctx.globalAlpha = 1;
          ctx.fillStyle = "rgba(0,0,0,0.65)";
          ctx.font = "bold 11px system-ui";
          ctx.textAlign = "center";
          ctx.fillText(String(n.finger), x + nw / 2, yb - 5);
        }
      }
      // bóng ma: hình thoi tại thời điểm lượt tốt nhất đã bấm
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = 2;
      ctx.strokeStyle = css.getPropertyValue("--foreground");
      for (const [b, midi] of ghost ?? []) {
        const g = kb.byMidi.get(midi);
        if (!g || b < beat - 0.3 || b > beat + visible) continue;
        const x = ((g.left + g.width / 2) / 100) * w;
        const yy = y(b);
        ctx.beginPath();
        ctx.moveTo(x, yy - 7);
        ctx.lineTo(x + 7, yy);
        ctx.lineTo(x, yy + 7);
        ctx.lineTo(x - 7, yy);
        ctx.closePath();
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      // đường chạm
      const grad = ctx.createLinearGradient(0, h - 14, 0, h);
      grad.addColorStop(0, "rgba(255,255,255,0)");
      grad.addColorStop(1, "rgba(255,255,255,0.28)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, h - 14, w, 14);
    },
  }));

  return <canvas ref={canvas} className={className} style={{ width: "100%", height: "100%", display: "block" }} />;
}
