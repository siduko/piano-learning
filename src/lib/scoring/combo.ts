import type { JudgeEvent } from "../engine/practice-engine";

export interface Combo {
  combo: number;
  best: number;
  label: string;
  tone: "good" | "warn" | "bad";
  /** tăng mỗi sự kiện để chạy lại hoạt ảnh */
  seq: number;
}

export const NO_COMBO: Combo = { combo: 0, best: 0, label: "", tone: "good", seq: 0 };

function judgement(e: JudgeEvent): Pick<Combo, "label" | "tone"> {
  if (e.kind === "miss") return { label: "Trượt", tone: "bad" };
  if (e.kind === "extra") return { label: "Sai phím", tone: "bad" };
  if (e.grade === "perfect") return { label: "Hoàn hảo", tone: "good" };
  const side = e.delta < 0 ? "Sớm" : "Muộn";
  return e.grade === "good" ? { label: `Tốt · ${side.toLowerCase()}`, tone: "good" } : { label: side, tone: "warn" };
}

export function comboStep(c: Combo, e: JudgeEvent): Combo {
  const combo = e.kind === "hit" ? c.combo + 1 : 0;
  return { combo, best: Math.max(c.best, combo), ...judgement(e), seq: c.seq + 1 };
}
