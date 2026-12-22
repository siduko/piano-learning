"use client";

import { useEffect, useImperativeHandle, useRef, useState } from "react";
import { layoutKeyboard } from "@/lib/music/keyboard-layout";
import { useSettings } from "@/lib/store/settings";

/** Theo lựa chọn của người học; chưa chọn thì theo hệ thống. */
export function useEffectsOn() {
  const wanted = useSettings((s) => s.effects);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return wanted ?? !reduced;
}

export interface FxHandle {
  /** tia lửa bắn lên từ phím */
  burst: (midi: number, color: string) => void;
  /** vòng sóng lan ra từ phím */
  wave: (midi: number, color: string, strength?: number) => void;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}
interface Ring {
  x: number;
  r: number;
  life: number;
  color: string;
  speed: number;
}

interface Props {
  lo: number;
  hi: number;
  ref?: React.Ref<FxHandle>;
  /** phím đang giữ → màu cột sáng */
  held?: () => Iterable<[number, string]>;
}

/** Lớp hiệu ứng phủ lên sân khấu; đáy canvas là mép trên bàn phím. */
export function FxCanvas({ lo, hi, ref, held }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const sparks = useRef<Spark[]>([]);
  const rings = useRef<Ring[]>([]);
  const heldRef = useRef(held);
  useEffect(() => {
    heldRef.current = held;
  }, [held]);

  const xOf = (midi: number, width: number) => {
    const g = layoutKeyboard(lo, hi).byMidi.get(midi);
    return g ? ((g.left + g.width / 2) / 100) * width : null;
  };

  useImperativeHandle(ref, () => ({
    burst(midi, color) {
      const c = canvas.current;
      if (!c) return;
      const x = xOf(midi, c.clientWidth);
      if (x === null) return;
      for (let i = 0; i < 22; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
        const v = 80 + Math.random() * 260;
        sparks.current.push({ x, y: c.clientHeight - 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color, size: 1.5 + Math.random() * 2.5 });
      }
    },
    wave(midi, color, strength = 90) {
      const c = canvas.current;
      if (!c) return;
      const x = xOf(midi, c.clientWidth);
      if (x === null) return;
      rings.current.push({ x, r: 6, life: 1, color, speed: 80 + strength * 2 });
    },
  }));

  useEffect(() => {
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = c.clientWidth;
      const h = c.clientHeight;
      if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      // canvas không hiểu var(), đổi sang giá trị thật theo giao diện hiện tại
      const css = getComputedStyle(c);
      const solid = (color: string) => (color.startsWith("--") ? css.getPropertyValue(color) : color);

      for (const [midi, color] of heldRef.current?.() ?? []) {
        const g = layoutKeyboard(lo, hi).byMidi.get(midi);
        if (!g) continue;
        const bw = (g.width / 100) * w;
        const height = Math.min(h, 140 + Math.sin(now / 90 + midi) * 14);
        const grad = ctx.createLinearGradient(0, h, 0, h - height);
        grad.addColorStop(0, solid(color));
        grad.addColorStop(1, "transparent");
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = grad;
        ctx.fillRect((g.left / 100) * w, h - height, bw, height);
      }

      sparks.current = sparks.current.filter((s) => (s.life -= dt * 1.6) > 0);
      for (const s of sparks.current) {
        s.vy += 420 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        ctx.globalAlpha = s.life;
        ctx.fillStyle = solid(s.color);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      rings.current = rings.current.filter((r) => (r.life -= dt * 0.7) > 0);
      for (const r of rings.current) {
        r.r += r.speed * dt;
        ctx.globalAlpha = r.life * 0.8;
        ctx.strokeStyle = solid(r.color);
        ctx.lineWidth = 2 + r.life * 6;
        ctx.beginPath();
        ctx.arc(r.x, h, r.r, Math.PI, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [lo, hi]);

  return <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 size-full" />;
}
