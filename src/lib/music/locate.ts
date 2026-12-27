/** Chỉ đường trên đàn thật: mô tả phím bằng mốc nhìn thấy được. Hàm thuần. */
import { isBlack, noteName, noteNameVi } from "./theory";

const PLACE = [
  "phím trắng ngay bên trái nhóm 2 phím đen",
  "phím đen thứ nhất của nhóm 2",
  "phím trắng nằm giữa nhóm 2 phím đen",
  "phím đen thứ hai của nhóm 2",
  "phím trắng ngay bên phải nhóm 2 phím đen",
  "phím trắng ngay bên trái nhóm 3 phím đen",
  "phím đen thứ nhất của nhóm 3",
  "phím trắng giữa phím đen thứ 1 và 2 của nhóm 3",
  "phím đen thứ hai của nhóm 3",
  "phím trắng giữa phím đen thứ 2 và 3 của nhóm 3",
  "phím đen thứ ba của nhóm 3",
  "phím trắng ngay bên phải nhóm 3 phím đen",
];

export const keyLabel = (midi: number) => `${noteNameVi(midi)} (${noteName(midi)})`;

/** Đô giữa là phím Đô thứ 4 tính từ mép trái đàn 88 phím. */
export function describeKey(midi: number) {
  if (midi === 60) return "Đô giữa: phím Đô thứ 4 tính từ mép trái";
  const octave = Math.floor(midi / 12) - 1;
  const where =
    octave === 4 ? "trong quãng tám bắt đầu từ Đô giữa" : octave < 1 ? "sát mép trái đàn" : `sau phím Đô thứ ${octave} tính từ trái`;
  return `${PLACE[midi % 12]}, ${where}`;
}

/** Từ phím `from` tới phím `to` phải đi thế nào. */
export function directions(from: number, to: number) {
  if (from === to) return "đúng phím";
  const side = to > from ? "phải" : "trái";
  const [a, b] = from < to ? [from, to] : [to, from];
  if ((b - a) % 12 === 0) return `sang ${side} ${(b - a) / 12} quãng tám`;
  if (isBlack(a) || isBlack(b)) return `sang ${side} ${b - a} phím (tính cả phím đen)`;
  let whites = 0;
  for (let m = a + 1; m <= b; m++) if (!isBlack(m)) whites++;
  return `sang ${side} ${whites} phím trắng`;
}
