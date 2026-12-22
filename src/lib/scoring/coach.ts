import { noteName } from "../music/theory";
import type { Piece } from "../music/types";
import type { Report } from "./judge";

export type CoachAction =
  | { kind: "loop"; from: number; to: number }
  | { kind: "tempo"; pct: number }
  | { kind: "mode"; mode: "watch" | "wait" | "play" }
  | { kind: "hands"; hands: "right" | "left" }
  | { kind: "latency"; ms: number };

export interface Suggestion {
  id: string;
  tone: "good" | "info" | "warn";
  title: string;
  detail: string;
  action?: { label: string; action: CoachAction };
}

interface Ctx {
  piece: Piece;
  tempoPct: number;
  latencyMs: number;
  mode: "play" | "wait";
}

/** Tìm đoạn (ô nhịp liên tiếp) yếu nhất. */
function weakestSpan(report: Report, span = 2) {
  const ms = report.perMeasure;
  if (ms.length === 0) return null;
  let best: { from: number; to: number; score: number } | null = null;
  for (let i = 0; i < ms.length; i++) {
    const slice = ms.slice(i, i + span);
    const score = slice.reduce((a, m) => a + m.score, 0) / slice.length;
    if (!best || score < best.score) best = { from: slice[0].measure, to: slice[slice.length - 1].measure, score };
  }
  return best;
}

export function coach(report: Report, ctx: Ctx): Suggestion[] {
  const out: Suggestion[] = [];
  const { piece, tempoPct } = ctx;

  if (report.total === 0) return out;

  // 1. Độ trễ hệ thống / xu hướng chơi sớm-muộn
  if (Math.abs(report.meanDeltaMs) >= 45 && report.stdDeltaMs < 70) {
    const late = report.meanDeltaMs > 0;
    out.push({
      id: "bias",
      tone: "warn",
      title: late ? "Bạn đang chơi trễ đều so với nhịp" : "Bạn đang chơi sớm đều so với nhịp",
      detail: `Độ lệch trung bình ${late ? "+" : ""}${report.meanDeltaMs} ms nhưng khá đều (±${report.stdDeltaMs} ms). Có thể do độ trễ của thiết bị/Bluetooth, hoặc do bạn nhìn nốt rồi mới bấm. Thử nhìn trước 1 phách, hoặc bù độ trễ.`,
      action: { label: `Bù ${late ? "-" : "+"}${Math.abs(report.meanDeltaMs)} ms`, action: { kind: "latency", ms: ctx.latencyMs + report.meanDeltaMs } },
    });
  } else if (report.stdDeltaMs >= 90) {
    out.push({
      id: "steady",
      tone: "warn",
      title: "Nhịp chưa đều",
      detail: `Độ lệch chuẩn ${report.stdDeltaMs} ms. Bật metronome và hạ tempo xuống để giữ nhịp ổn định trước khi tăng tốc.`,
      action: { label: `Giảm tempo còn ${Math.max(40, tempoPct - 15)}%`, action: { kind: "tempo", pct: Math.max(40, tempoPct - 15) } },
    });
  }

  // 2. Hai tay lệch nhau
  const { right, left } = report.perHand;
  if (right.total >= 4 && left.total >= 4 && Math.abs(right.score - left.score) >= 20) {
    const weak = right.score < left.score ? "right" : "left";
    out.push({
      id: "hand",
      tone: "info",
      title: `${weak === "right" ? "Tay phải" : "Tay trái"} yếu hơn (${weak === "right" ? right.score : left.score}% so với ${weak === "right" ? left.score : right.score}%)`,
      detail: "Luyện riêng từng tay chậm rãi rồi ghép lại sẽ nhanh hơn là chơi hai tay liên tục.",
      action: { label: `Tập riêng ${weak === "right" ? "tay phải" : "tay trái"}`, action: { kind: "hands", hands: weak } },
    });
  }

  // 3. Đoạn yếu nhất → loop
  const weak = weakestSpan(report, Math.min(2, report.perMeasure.length));
  if (weak && weak.score < 75 && report.perMeasure.length > 2) {
    out.push({
      id: "loop",
      tone: "warn",
      title: `Ô nhịp ${weak.from + 1}${weak.to !== weak.from ? `–${weak.to + 1}` : ""} là chỗ khó nhất`,
      detail: `Chỉ đạt ${Math.round(weak.score)}% ở đoạn này. Lặp lại đoạn này 5 lần thật chậm sẽ hiệu quả hơn chơi cả bài.`,
      action: { label: "Lặp đoạn này", action: { kind: "loop", from: weak.from, to: weak.to } },
    });
  }

  // 4. Nốt hay bị sót
  const topMiss = report.missedPitches[0];
  if (topMiss && topMiss.count >= 2) {
    out.push({
      id: "missed-pitch",
      tone: "info",
      title: `Hay bỏ sót nốt ${noteName(topMiss.midi, piece.fifths)}`,
      detail: `Nốt này bị sót ${topMiss.count} lần. Kiểm tra vị trí tay hoặc dấu hoá bên cạnh nốt này.`,
    });
  }

  // 5. Nhấn nhầm phím
  if (report.wrongPitch >= 3) {
    out.push({
      id: "wrong",
      tone: "warn",
      title: `Nhấn nhầm phím ${report.wrongPitch} lần`,
      detail: "Thử chế độ \"Học từng nốt\": bài sẽ chờ bạn bấm đúng nốt trước khi đi tiếp, giúp ghi nhớ vị trí phím.",
      action: { label: "Chuyển sang học từng nốt", action: { kind: "mode", mode: "wait" } },
    });
  } else if (report.extras >= Math.max(5, report.total * 0.25)) {
    out.push({
      id: "extras",
      tone: "info",
      title: "Nhiều nốt thừa",
      detail: "Bạn nhấn nhiều phím hơn bản nhạc. Đọc kỹ dấu lặng và giữ đúng số phách.",
    });
  }

  // 6. Tổng quan → tăng/giảm tempo
  if (report.score >= 90) {
    if (tempoPct < 100) {
      out.push({
        id: "faster",
        tone: "good",
        title: "Rất tốt! Sẵn sàng tăng tốc",
        detail: `Bạn đã đạt ${report.score}% ở ${tempoPct}% tốc độ. Tăng thêm 10% để thử thách.`,
        action: { label: `Tăng lên ${Math.min(100, tempoPct + 10)}%`, action: { kind: "tempo", pct: Math.min(100, tempoPct + 10) } },
      });
    } else {
      out.push({
        id: "master",
        tone: "good",
        title: "Bạn đã thuần thục bài này",
        detail: "Hãy thử chơi với cảm xúc: nhấn nhá mạnh–nhẹ, hoặc chuyển sang bài kế tiếp trong lộ trình.",
      });
    }
  } else if (report.score < 55) {
    out.push({
      id: "slower",
      tone: "info",
      title: "Hãy chậm lại để chắc hơn",
      detail: "Điểm dưới 55% thường nghĩa là tốc độ vượt khả năng hiện tại. Chơi ở 50–60% tốc độ cho tới khi đạt 85% rồi mới tăng dần.",
      action: { label: "Chơi ở 60%", action: { kind: "tempo", pct: 60 } },
    });
    if (ctx.mode === "play") {
      out.push({
        id: "wait-mode",
        tone: "info",
        title: "Học nốt trước, chơi nhịp sau",
        detail: "Chế độ \"Học từng nốt\" không bị áp lực thời gian.",
        action: { label: "Học từng nốt", action: { kind: "mode", mode: "wait" } },
      });
    }
  }

  return out.slice(0, 5);
}
