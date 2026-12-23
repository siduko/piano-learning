/** Các tiếng đàn tổng hợp. partials: [bội số tần số, độ lớn, thời gian tắt (giây)]. */
export interface VoiceDef {
  id: string;
  name: string;
  group: "Piano" | "Piano điện" | "Cổ điển" | "Organ" | "Dàn nhạc";
  wave?: OscillatorType;
  partials: [number, number, number][];
  attack: number;
  /** giữ tiếng đến khi nhả phím (organ, dây…) */
  held?: boolean;
  /** thời gian tắt sau khi nhả (giây) */
  release: number;
  /** lọc thông thấp = tần số nốt × bright + 800 Hz */
  bright: number;
  fm?: { ratio: number; index: number; decay: number };
  vibrato?: { rate: number; cents: number };
  /** số hiệu General MIDI để gửi sang đàn thật */
  program: number;
}

export const VOICES: VoiceDef[] = [
  { id: "grand", name: "Grand hoà nhạc", group: "Piano", partials: [[1, 1, 2.8], [2, 0.45, 1.6], [3, 0.22, 1], [4, 0.1, 0.6]], attack: 0.004, release: 0.35, bright: 6, program: 0 },
  { id: "bright", name: "Grand sáng", group: "Piano", partials: [[1, 1, 2.6], [2, 0.6, 1.6], [3, 0.4, 1.1], [4, 0.22, 0.8], [6, 0.08, 0.4]], attack: 0.002, release: 0.3, bright: 12, program: 1 },
  { id: "mellow", name: "Grand ấm", group: "Piano", partials: [[1, 1, 3], [2, 0.28, 1.6], [3, 0.08, 0.8]], attack: 0.008, release: 0.45, bright: 3, program: 0 },
  { id: "upright", name: "Upright", group: "Piano", partials: [[1, 1, 1.8], [2.003, 0.5, 1], [3.01, 0.3, 0.6], [5, 0.06, 0.3]], attack: 0.003, release: 0.25, bright: 5, program: 0 },
  { id: "ep-tine", name: "E.Piano Tine", group: "Piano điện", partials: [[1, 1, 3], [2, 0.12, 1.2]], attack: 0.004, release: 0.3, bright: 8, fm: { ratio: 1, index: 1.6, decay: 0.7 }, program: 4 },
  { id: "ep-fm", name: "E.Piano FM", group: "Piano điện", partials: [[1, 1, 2.6]], attack: 0.003, release: 0.3, bright: 14, fm: { ratio: 14, index: 0.7, decay: 0.35 }, program: 5 },
  { id: "harpsichord", name: "Harpsichord", group: "Cổ điển", wave: "sawtooth", partials: [[1, 0.5, 1.2], [2, 0.3, 0.9], [4, 0.12, 0.5]], attack: 0.002, release: 0.12, bright: 14, program: 6 },
  { id: "vibes", name: "Vibraphone", group: "Cổ điển", partials: [[1, 1, 3.5], [4, 0.25, 1.2], [10, 0.04, 0.2]], attack: 0.002, release: 0.6, bright: 12, vibrato: { rate: 5.5, cents: 9 }, program: 11 },
  { id: "organ-jazz", name: "Organ jazz", group: "Organ", partials: [[0.5, 0.5, 1], [1, 0.7, 1], [2, 0.35, 1], [3, 0.3, 1], [4, 0.15, 1]], attack: 0.008, held: true, release: 0.08, bright: 9, vibrato: { rate: 6.5, cents: 7 }, program: 16 },
  { id: "organ-church", name: "Organ nhà thờ", group: "Organ", partials: [[0.5, 0.5, 1], [1, 0.6, 1], [2, 0.45, 1], [4, 0.3, 1], [8, 0.14, 1]], attack: 0.06, held: true, release: 0.3, bright: 16, program: 19 },
  { id: "strings", name: "Dàn dây", group: "Dàn nhạc", wave: "sawtooth", partials: [[1, 0.35, 1], [1.004, 0.3, 1], [2, 0.08, 1]], attack: 0.18, held: true, release: 0.5, bright: 5, vibrato: { rate: 5, cents: 6 }, program: 48 },
  { id: "choir", name: "Hợp xướng", group: "Dàn nhạc", wave: "triangle", partials: [[1, 0.7, 1], [1.006, 0.5, 1], [2, 0.18, 1]], attack: 0.25, held: true, release: 0.6, bright: 3, vibrato: { rate: 4.5, cents: 12 }, program: 52 },
];

export const voiceById = (id: string) => VOICES.find((v) => v.id === id) ?? VOICES[0];
