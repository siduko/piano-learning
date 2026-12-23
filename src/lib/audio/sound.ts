/** Phần thuần của tiếng đàn: cao độ, độ nhạy phím, chia và ghép phím. */

export type Temperament = "equal" | "just" | "pythagorean" | "meantone" | "werckmeister" | "kirnberger";
export type Touch = "soft" | "medium" | "hard" | "fixed";

/** Độ lệch (cent) so với bình quân của 12 bậc tính từ nốt gốc. */
export const TEMPERAMENTS: Record<Temperament, { name: string; cents: number[] }> = {
  equal: { name: "Bình quân", cents: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  just: { name: "Thuần (Just)", cents: [0, 11.7, 3.9, 15.6, -13.7, -2, -9.8, 2, 13.7, -15.6, 17.6, -11.7] },
  pythagorean: { name: "Pythagoras", cents: [0, 13.7, 3.9, -5.9, 7.8, -2, 11.7, 2, 15.6, 5.9, -3.9, 9.8] },
  meantone: { name: "Trung dung (Meantone)", cents: [0, -24, -6.8, 10.3, -13.7, 3.4, -20.5, -3.4, -27.4, -10.3, 6.8, -17.1] },
  werckmeister: { name: "Werckmeister III", cents: [0, -9.8, -7.8, -5.9, -9.8, -2, -11.7, -3.9, -7.8, -11.7, -3.9, -7.8] },
  kirnberger: { name: "Kirnberger III", cents: [0, -9.8, -6.8, -5.9, -13.7, -2, -9.8, -3.4, -7.8, -10.3, -3.9, -11.7] },
};

export interface Tuning {
  a4: number;
  temperament: Temperament;
  /** nốt gốc của âm luật, 0 = Đô */
  temperamentRoot: number;
}

/** Tần số (Hz); La4 luôn đúng bằng chuẩn âm đã chọn. */
export function noteFreq(midi: number, t: Tuning) {
  const cents = TEMPERAMENTS[t.temperament].cents;
  const at = (m: number) => cents[(((m - t.temperamentRoot) % 12) + 12) % 12];
  return t.a4 * Math.pow(2, (midi - 69) / 12 + (at(midi) - at(69)) / 1200);
}

/** Đường cong độ nhạy: "soft" = phím nhẹ (đánh khẽ đã to), "hard" = phải đánh mạnh. */
export function applyTouch(velocity: number, touch: Touch, fixed: number) {
  if (touch === "fixed") return fixed;
  const exp = touch === "soft" ? 0.6 : touch === "hard" ? 1.6 : 1;
  return Math.max(1, Math.min(127, Math.round(127 * Math.pow(velocity / 127, exp))));
}

export interface Routing {
  voice: string;
  layer: boolean;
  layerVoice: string;
  /** 0..1, độ lớn của tiếng ghép */
  layerBalance: number;
  split: boolean;
  splitVoice: string;
  /** phím thấp hơn mốc này dùng tiếng tay trái */
  splitPoint: number;
  transpose: number;
  octave: number;
}

export interface Part {
  voice: string;
  midi: number;
  gain: number;
}

/** Một phím bấm → các tiếng cần phát. Chia phím xét theo phím bấm, trước khi chuyển giọng. */
export function routeNote(key: number, r: Routing): Part[] {
  const midi = key + r.transpose + r.octave * 12;
  if (r.split && key < r.splitPoint) return [{ voice: r.splitVoice, midi, gain: 1 }];
  const main = { voice: r.voice, midi, gain: 1 };
  return r.layer ? [main, { voice: r.layerVoice, midi, gain: r.layerBalance }] : [main];
}
