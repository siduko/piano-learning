import type { Level } from "./music/types";

export type Visual =
  | { type: "keys"; lo: number; hi: number; accents?: { midi: number; color: string }[]; caption?: string }
  | { type: "staff"; rh?: string; lh?: string; fifths?: number; ts?: [number, number]; caption?: string };

export interface Concept {
  title: string;
  body: string;
  visual?: Visual;
  /** thử thách riêng; không khai báo thì suy ra từ hình minh hoạ */
  task?: { prompt: string; options: number[][] };
}

export type DrillKind = "staff" | "name" | "letter" | "convert" | "interval" | "chord";

export interface DrillConfig {
  id: string;
  title: string;
  kind: DrillKind;
  /** các nốt MIDI có thể xuất hiện (với interval/chord: nốt gốc) */
  pool: number[];
  clef?: "treble" | "bass";
  rounds?: number;
  /** chỉ cần đúng tên nốt, không cần đúng quãng tám */
  anyOctave?: boolean;
  /** interval: các khoảng (nửa cung) có thể hỏi */
  intervals?: number[];
  /** chord: loại hợp âm */
  chords?: ("maj" | "min")[];
  fifths?: number;
}

export type Exercise =
  | { kind: "piece"; pieceId: string; note?: string }
  | { kind: "drill"; drill: DrillConfig }
  | { kind: "link"; href: string; label: string };

export interface Lesson {
  id: string;
  level: Level;
  title: string;
  goal: string;
  minutes: number;
  concepts: Concept[];
  exercises: Exercise[];
}

export const LEVELS: Record<Level, { name: string; blurb: string }> = {
  1: { name: "Cấp 1 · Làm quen", blurb: "Phím đàn, khuông nhạc, nốt đầu tiên" },
  2: { name: "Cấp 2 · Nền tảng", blurb: "Nhịp, hai tay, thăng giáng, gam Đô" },
  3: { name: "Cấp 3 · Trung cấp", blurb: "Quãng, hợp âm, hoá biểu, đệm" },
  4: { name: "Cấp 4 · Khá", blurb: "Điệu thức thứ, nhịp phức, tác phẩm kinh điển" },
  5: { name: "Cấp 5 · Đọc nhạc tự do", blurb: "Đọc nhạc nhanh & nhập bản nhạc của bạn" },
  6: { name: "Cấp 6 · Nâng cao", blurb: "Mở rộng không giới hạn với thư viện" },
};

const accent = (midis: number[], color: string) => midis.map((midi) => ({ midi, color }));
const BLUE = "oklch(0.78 0.12 250)";
const AMBER = "oklch(0.85 0.14 85)";
const GREEN = "oklch(0.82 0.14 155)";
const PINK = "oklch(0.8 0.13 350)";

const WHITE_C4 = [60, 62, 64, 65, 67, 69, 71, 72];

export const LESSONS: Lesson[] = [
  {
    id: "keys",
    level: 1,
    title: "Phím đàn & tên nốt",
    goal: "Nhận ra phím trắng, phím đen và gọi tên 7 nốt tự nhiên.",
    minutes: 15,
    concepts: [
      {
        title: "Phím đen đi theo nhóm 2 và 3",
        task: { prompt: "Bấm cả hai phím của một nhóm 2 phím đen", options: [[49, 51], [61, 63]] },
        body: "Nhìn vào bàn phím: các phím đen tạo thành nhóm 2 phím rồi nhóm 3 phím, lặp lại. Đây là “bản đồ” để bạn không bao giờ lạc trên đàn.",
        visual: { type: "keys", lo: 48, hi: 71, accents: accent([49, 51, 54, 56, 58], AMBER), caption: "Màu vàng: nhóm 2 phím đen (Đô♯ Rê♯) và nhóm 3 phím đen (Fa♯ Sol♯ La♯)" },
      },
      {
        title: "7 chữ cái: A B C D E F G",
        task: { prompt: "Tìm cả ba phím Đô", options: [[48, 60, 72]] },
        body: "Đô–Rê–Mi–Fa–Sol–La–Si tương ứng C–D–E–F–G–A–B. Đô (C) luôn nằm ngay bên trái nhóm 2 phím đen. Sau Si (B) lại quay về Đô (C) — đó là một quãng tám.",
        visual: { type: "keys", lo: 48, hi: 83, accents: accent([48, 60, 72], BLUE), caption: "Màu xanh: tất cả phím Đô (C)" },
      },
      {
        title: "Đô giữa (Middle C = C4)",
        task: { prompt: "Đâu là Đô giữa?", options: [[60]] },
        body: "Đô ở giữa đàn gọi là C4. Ngón cái tay phải đặt ở đây là vị trí xuất phát của hầu hết bài đầu tiên. Trên Yamaha P-45 đó là phím Đô gần chính giữa 88 phím.",
        visual: { type: "keys", lo: 55, hi: 76, accents: accent([60], PINK), caption: "Màu hồng: Đô giữa (C4)" },
      },
    ],
    exercises: [
      { kind: "drill", drill: { id: "keys-any", title: "Tìm nốt theo tên (mọi quãng tám)", kind: "name", pool: [60, 62, 64, 65, 67, 69, 71], anyOctave: true, rounds: 10 } },
      { kind: "drill", drill: { id: "keys-c4", title: "Tìm nốt quanh Đô giữa", kind: "name", pool: WHITE_C4, rounds: 12 } },
    ],
  },
  {
    id: "letter-names",
    level: 1,
    title: "C D E: đổi từ Đô Rê Mi",
    goal: "Nhìn chữ cái là tìm được phím, không phải dịch nhẩm.",
    minutes: 15,
    concepts: [
      {
        title: "Cùng một phím, hai cách gọi",
        body: "C = Đô, D = Rê, E = Mi, F = Fa, G = Sol, A = La, B = Si. Bảng chữ cái không bắt đầu từ Đô: Đô là C, đi hết tới G thì quay lại A (La), B (Si), rồi mới tới C.",
        visual: { type: "keys", lo: 60, hi: 71, accents: accent([60, 62, 64], BLUE), caption: "C D E = Đô Rê Mi" },
        task: { prompt: "Bấm C, D và E trong cùng một quãng tám", options: [[48, 50, 52], [60, 62, 64], [72]] },
      },
      {
        title: "Ba cái mốc: C, F, A",
        body: "Đừng đếm từ đầu mỗi lần. Nhớ ba mốc: C (Đô) ngay trái nhóm 2 phím đen, F (Fa) ngay trái nhóm 3 phím đen, A (La) giữa hai phím đen cuối của nhóm 3. Các chữ còn lại chỉ cách mốc một bước.",
        visual: { type: "keys", lo: 60, hi: 71, accents: accent([60, 65, 69], AMBER), caption: "Ba mốc C, F, A" },
        task: { prompt: "Bấm F và A trong cùng một quãng tám", options: [[53, 57], [65, 69]] },
      },
      {
        title: "G – A – B: chỗ hay rối",
        body: "G là Sol, A là La, B là Si. Mẹo: A là chữ đầu bảng chữ cái và trùng với âm “a” trong La. G đứng ngay trước A, giống Sol đứng ngay trước La.",
        visual: { type: "keys", lo: 60, hi: 71, accents: accent([67, 69, 71], GREEN), caption: "G A B = Sol La Si" },
        task: { prompt: "Bấm G, A và B trong cùng một quãng tám", options: [[55, 57, 59], [67, 69, 71]] },
      },
    ],
    exercises: [
      { kind: "drill", drill: { id: "cde-convert", title: "Đổi Đô Rê Mi ↔ C D E", kind: "convert", pool: [60, 62, 64, 65, 67, 69, 71], rounds: 14 } },
      { kind: "drill", drill: { id: "cde-keys", title: "Thấy chữ cái, bấm phím", kind: "letter", pool: [60, 62, 64, 65, 67, 69, 71], anyOctave: true, rounds: 12 } },
    ],
  },
  {
    id: "staff-treble",
    level: 1,
    title: "Khuông nhạc & khoá Sol",
    goal: "Đọc 5 nốt đầu tiên Đô–Rê–Mi–Fa–Sol trên khuông khoá Sol.",
    minutes: 20,
    concepts: [
      {
        title: "Khuông nhạc có 5 dòng, 4 khe",
        body: "Đếm dòng từ dưới lên. Nốt càng cao thì nằm càng cao trên khuông. Khoá Sol 𝄞 quấn quanh dòng thứ 2 — đó chính là nốt Sol (G4).",
        visual: { type: "staff", rh: "C4:q D4:q E4:q F4:q | G4:w", caption: "Đô Rê Mi Fa Sol: Đô nằm dưới khuông trên 1 dòng kẻ phụ" },
      },
      {
        title: "Mẹo nhớ tên nốt",
        body: "Các dòng (từ dưới): Mi – Sol – Si – Rê – Fa (E G B D F). Các khe (từ dưới): Fa – La – Đô – Mi (F A C E, đọc như “FACE”).",
        visual: { type: "staff", rh: "E4:q G4:q B4:q D5:q | F5:w", caption: "Các nốt nằm trên dòng kẻ" },
      },
    ],
    exercises: [
      { kind: "drill", drill: { id: "treble-5", title: "Đọc nốt khoá Sol (Đô–Sol)", kind: "staff", clef: "treble", pool: [60, 62, 64, 65, 67], rounds: 12 } },
      { kind: "piece", pieceId: "c-position-rh" },
    ],
  },
  {
    id: "staff-bass",
    level: 1,
    title: "Khoá Fa – tay trái",
    goal: "Đọc nốt khoá Fa và chơi vị trí Đô bằng tay trái.",
    minutes: 20,
    concepts: [
      {
        title: "Khoá Fa dành cho tay trái",
        body: "Khoá Fa 𝄢 có hai chấm kẹp dòng thứ 4 — đó là nốt Fa (F3). Các nốt trên khuông Fa thấp hơn khuông Sol.",
        visual: { type: "staff", lh: "C3:q D3:q E3:q F3:q | G3:w", caption: "Vị trí Đô tay trái: Đô3 → Sol3" },
      },
      {
        title: "Mẹo nhớ",
        body: "Dòng (từ dưới): Sol – Si – Rê – Fa – La (G B D F A). Khe (từ dưới): La – Đô – Mi – Sol (A C E G). Đô giữa nằm ở dòng phụ phía TRÊN khuông Fa.",
        visual: { type: "staff", lh: "G2:q B2:q D3:q F3:q | A3:w", caption: "Các nốt trên dòng kẻ khuông Fa" },
      },
    ],
    exercises: [
      { kind: "drill", drill: { id: "bass-5", title: "Đọc nốt khoá Fa (Đô–Sol)", kind: "staff", clef: "bass", pool: [48, 50, 52, 53, 55], rounds: 12 } },
      { kind: "piece", pieceId: "c-position-lh" },
    ],
  },
  {
    id: "read-and-play",
    level: 1,
    title: "Đọc khuông nhạc rồi bấm đàn",
    goal: "Nhìn một dòng nhạc ngắn và bấm đúng phím, đúng tay, đúng số phách.",
    minutes: 25,
    concepts: [
      {
        title: "Bốn câu hỏi cho mỗi nốt",
        body: "1) Khoá nào? Khoá Sol là tay phải, khoá Fa là tay trái. 2) Nốt ở dòng hay khe nào? Đó là tên nốt. 3) Phím nào? Tìm trên đàn. 4) Hình nốt gì? Đen giữ 1 phách, trắng 2, tròn 4. Đọc từ trái sang phải.",
        visual: { type: "staff", rh: "C4:q E4:q G4:q E4:q | C4:w", caption: "Bốn nốt đen, rồi một nốt tròn" },
      },
      {
        title: "Nhớ vài nốt mốc trước",
        body: "Đô giữa (C4): dòng kẻ phụ ngay dưới khuông Sol. Sol (G4): dòng 2, chỗ khoá Sol cuộn quanh. Đô cao (C5): khe thứ 3. Gặp nốt lạ thì đếm từ mốc gần nhất.",
        visual: { type: "staff", rh: "C4:h G4:h | C5:w", caption: "Đô giữa · Sol · Đô cao" },
      },
      {
        title: "Đi bước và nhảy",
        body: "Từ dòng sang khe liền kề là đi một bước: bấm phím trắng kế bên. Từ dòng sang dòng (hoặc khe sang khe) là nhảy: bỏ qua một phím trắng. Nốt đi lên thì tay đi sang phải.",
        visual: { type: "staff", rh: "C4:q D4:q E4:q F4:q | E4:q G4:q E4:q C4:q", caption: "Ô 1 đi bước, ô 2 nhảy" },
      },
    ],
    exercises: [
      { kind: "drill", drill: { id: "read-landmarks", title: "Nhận nốt mốc", kind: "staff", clef: "treble", pool: [60, 67, 72], rounds: 10 } },
      { kind: "drill", drill: { id: "read-treble", title: "Đọc cả quãng tám khoá Sol", kind: "staff", clef: "treble", pool: WHITE_C4, rounds: 12 } },
      { kind: "piece", pieceId: "c-position-rh" },
      { kind: "piece", pieceId: "mary-lamb" },
    ],
  },
  {
    id: "rhythm-basics",
    level: 1,
    title: "Trường độ: tròn, trắng, đen",
    goal: "Giữ phím đủ số phách và đếm nhịp đều.",
    minutes: 20,
    concepts: [
      {
        title: "Đếm phách",
        body: "Nốt tròn = 4 phách, nốt trắng = 2 phách, nốt đen = 1 phách. Hãy đếm to “1-2-3-4” và giữ phím đúng đến hết số phách của nốt.",
        visual: { type: "staff", rh: "G4:w | G4:h G4:h | G4:q G4:q G4:q G4:q", caption: "Tròn · hai trắng · bốn đen" },
      },
      {
        title: "Dùng chế độ chấm điểm",
        body: "Khi bạn đã thuộc vị trí nốt, hãy chuyển sang “Chấm điểm”: app đếm nhịp 1 ô trước khi bắt đầu và đánh giá độ chính xác từng nốt (±70ms = tuyệt vời).",
      },
    ],
    exercises: [
      { kind: "piece", pieceId: "rhythm-basic" },
      { kind: "piece", pieceId: "hot-cross-buns" },
      { kind: "piece", pieceId: "mary-lamb" },
    ],
  },
  {
    id: "meter",
    level: 2,
    title: "Nhịp & ô nhịp",
    goal: "Hiểu số chỉ nhịp 4/4, 3/4 và cảm nhận phách mạnh – nhẹ.",
    minutes: 15,
    concepts: [
      {
        title: "Số chỉ nhịp",
        body: "Số trên: số phách trong một ô nhịp. Số dưới: loại nốt tính một phách (4 = nốt đen). 4/4: mạnh–nhẹ–vừa–nhẹ. 3/4 (waltz): mạnh–nhẹ–nhẹ.",
        visual: { type: "staff", rh: "C5:h E5:q G5:q | C5:q E5:q G5:h", ts: [4, 4], caption: "4/4 — mỗi ô nhịp 4 phách" },
      },
      {
        title: "Nhịp 3/4",
        body: "Mỗi ô có 3 phách. Nốt trắng chấm dôi chiếm trọn một ô.",
        visual: { type: "staff", rh: "E5:q D5:q C5:q | G4:3", ts: [3, 4], caption: "3/4 — đếm “1-2-3, 1-2-3”" },
      },
    ],
    exercises: [
      { kind: "piece", pieceId: "happy-birthday" },
      { kind: "piece", pieceId: "twinkle" },
    ],
  },
  {
    id: "eighths-rests",
    level: 2,
    title: "Móc đơn, chấm dôi & dấu lặng",
    goal: "Chơi nốt nửa phách, nốt có chấm và im lặng đúng nhịp.",
    minutes: 25,
    concepts: [
      {
        title: "Móc đơn = nửa phách",
        body: "Đếm “1 và 2 và 3 và 4 và”. Hai móc đơn bằng một nốt đen. Dấu chấm dôi cộng thêm một nửa giá trị: đen chấm = 1,5 phách.",
        visual: { type: "staff", rh: "C5:q C5:e C5:e C5:q. D5:e | E5:h r:h", caption: "Móc đơn, đen chấm dôi, dấu lặng trắng" },
      },
      {
        title: "Dấu lặng cũng là âm nhạc",
        body: "Khi gặp dấu lặng, hãy nhấc tay và tiếp tục đếm. Nhiều bạn thường bấm sớm ngay sau dấu lặng — hãy để ý khi app chấm điểm.",
      },
    ],
    exercises: [
      { kind: "piece", pieceId: "rhythm-eighths" },
      { kind: "piece", pieceId: "rhythm-rests" },
      { kind: "piece", pieceId: "jingle-bells" },
    ],
  },
  {
    id: "hands-together",
    level: 2,
    title: "Hai tay phối hợp",
    goal: "Chơi giai điệu tay phải cùng đệm tay trái.",
    minutes: 25,
    concepts: [
      {
        title: "Quy trình luyện hai tay",
        body: "1) Tập riêng từng tay thật chậm. 2) Ghép từng ô nhịp (dùng “chạm ô nhịp” để lặp đoạn). 3) Tăng dần tốc độ lên 100%. Tránh chơi cả bài rồi sửa sau.",
        visual: { type: "staff", rh: "E4:q E4:q F4:q G4:q", lh: "C3:w", caption: "Tay trái giữ nốt tròn trong khi tay phải đi giai điệu" },
      },
    ],
    exercises: [
      { kind: "piece", pieceId: "ode-to-joy" },
      { kind: "piece", pieceId: "twinkle" },
    ],
  },
  {
    id: "accidentals",
    level: 2,
    title: "Thăng, giáng & phím đen",
    goal: "Biết ♯ và ♭ là gì và tìm được trên bàn phím.",
    minutes: 20,
    concepts: [
      {
        title: "♯ lên nửa cung, ♭ xuống nửa cung",
        body: "Nửa cung = phím liền kề (kể cả phím đen). Đô♯ là phím đen bên phải Đô. Rê♭ là phím đen bên trái Rê → cùng một phím, hai tên (đồng âm khác tên).",
        visual: { type: "keys", lo: 60, hi: 71, accents: accent([61, 63, 66, 68, 70], AMBER), caption: "Phím đen: Đô♯/Rê♭, Rê♯/Mi♭, Fa♯/Sol♭, Sol♯/La♭, La♯/Si♭" },
      },
      {
        title: "Dấu hoá có hiệu lực cả ô nhịp",
        body: "Dấu ♯/♭ ghi trước nốt áp dụng cho các nốt cùng tên trong ô nhịp đó, hết ô nhịp thì mất hiệu lực. Dấu hoàn ♮ huỷ dấu hoá.",
        visual: { type: "staff", rh: "C4:q C#4:q D4:q D#4:q | E4:q F4:q F#4:q G4:q", caption: "Gam nửa cung đi lên" },
      },
    ],
    exercises: [
      { kind: "drill", drill: { id: "black-keys", title: "Đọc nốt có dấu thăng", kind: "staff", clef: "treble", pool: [61, 63, 66, 68, 70, 60, 62, 64, 65, 67], rounds: 12 } },
      { kind: "piece", pieceId: "chromatic-up" },
    ],
  },
  {
    id: "c-scale",
    level: 2,
    title: "Gam Đô trưởng & bấm ngón",
    goal: "Chơi gam Đô trưởng hai tay mượt mà.",
    minutes: 25,
    concepts: [
      {
        title: "Công thức gam trưởng: T T ½ T T T ½",
        body: "T = một cung (cách 1 phím), ½ = nửa cung (liền kề). Đô trưởng chỉ dùng phím trắng vì nửa cung rơi đúng Mi–Fa và Si–Đô.",
        visual: { type: "keys", lo: 60, hi: 72, accents: accent([64, 65, 71, 72], PINK), caption: "Hồng: hai chỗ nửa cung (Mi–Fa, Si–Đô)" },
      },
      {
        title: "Luồn ngón cái",
        body: "Tay phải đi lên: 1-2-3, luồn ngón cái (1), rồi 2-3-4-5. Tay trái đi lên: 5-4-3-2-1, ngón 3 vòng qua cái. Số ngón hiển thị ngay trên phím sáng và trên thác nốt.",
      },
    ],
    exercises: [{ kind: "piece", pieceId: "c-major-scale" }],
  },
  {
    id: "intervals",
    level: 3,
    title: "Quãng",
    goal: "Nhận biết và chơi các quãng 2, 3, 4, 5, 8 từ một nốt cho trước.",
    minutes: 25,
    concepts: [
      {
        title: "Quãng là khoảng cách giữa hai nốt",
        body: "Đếm tên nốt (cả hai đầu): Đô→Mi = quãng 3; Đô→Sol = quãng 5. Chất lượng (trưởng/thứ/đúng) quyết định bằng số nửa cung: 3 thứ = 3 nửa cung, 3 trưởng = 4, 5 đúng = 7, 8 = 12.",
        visual: { type: "keys", lo: 60, hi: 72, accents: [{ midi: 60, color: BLUE }, { midi: 64, color: GREEN }, { midi: 67, color: AMBER }, { midi: 72, color: PINK }], caption: "Đô → Mi (3 trưởng), Sol (5 đúng), Đô (8)" },
      },
    ],
    exercises: [
      { kind: "drill", drill: { id: "intervals-1", title: "Quãng đi lên từ nốt gốc", kind: "interval", pool: [60, 62, 65, 67], intervals: [2, 4, 5, 7, 12], rounds: 10 } },
      { kind: "drill", drill: { id: "intervals-2", title: "Quãng trưởng & thứ", kind: "interval", pool: [60, 62, 64, 65, 67, 69], intervals: [1, 2, 3, 4, 5, 7, 8, 9], rounds: 10 } },
    ],
  },
  {
    id: "triads",
    level: 3,
    title: "Hợp âm ba",
    goal: "Xây và chơi hợp âm trưởng/thứ ở thể gốc, tiến hành I–IV–V–I.",
    minutes: 30,
    concepts: [
      {
        title: "Hợp âm ba = gốc + quãng 3 + quãng 5",
        body: "Trưởng: 4 + 3 nửa cung (Đô–Mi–Sol). Thứ: 3 + 4 nửa cung (Đô–Mi♭–Sol). Hợp âm trưởng nghe sáng, hợp âm thứ nghe buồn.",
        visual: { type: "keys", lo: 60, hi: 72, accents: accent([60, 64, 67], GREEN), caption: "Đô trưởng: Đô – Mi – Sol" },
      },
      {
        title: "I – IV – V: ba hợp âm quyền lực",
        body: "Trong Đô trưởng: I = Đô, IV = Fa, V = Sol. Rất nhiều bài hát chỉ dùng ba hợp âm này.",
        visual: { type: "staff", rh: "C4+E4+G4:h C4+F4+A4:h | B3+D4+G4:h C4+E4+G4:h", lh: "C3:h F2:h | G2:h C3:h", caption: "Tiến hành I – IV – V – I" },
      },
    ],
    exercises: [
      { kind: "drill", drill: { id: "triads-1", title: "Bấm hợp âm ba thể gốc", kind: "chord", pool: [60, 65, 67, 62, 64, 69], chords: ["maj", "min"], rounds: 8 } },
      { kind: "piece", pieceId: "chords-i-iv-v" },
    ],
  },
  {
    id: "key-signatures",
    level: 3,
    title: "Hoá biểu: Sol trưởng & Fa trưởng",
    goal: "Đọc hoá biểu ở đầu khuông và chơi gam có dấu hoá.",
    minutes: 25,
    concepts: [
      {
        title: "Hoá biểu cho biết bài ở giọng nào",
        body: "1 thăng (Fa♯) = Sol trưởng. 1 giáng (Si♭) = Fa trưởng. Dấu hoá ở đầu khuông áp dụng cho mọi nốt cùng tên suốt bài.",
        visual: { type: "staff", rh: "G4:q A4:q B4:q C5:q | D5:q E5:q F#5:q G5:q", fifths: 1, caption: "Sol trưởng — Fa♯ nằm trong hoá biểu, không cần ghi lại" },
      },
    ],
    exercises: [
      { kind: "piece", pieceId: "g-major-scale" },
      { kind: "piece", pieceId: "f-major-scale" },
    ],
  },
  {
    id: "accompaniment",
    level: 3,
    title: "Đệm: hợp âm rải, Waltz & Alberti",
    goal: "Chơi ba mẫu đệm phổ biến nhất.",
    minutes: 30,
    concepts: [
      {
        title: "Ba mẫu đệm",
        body: "Hợp âm rải: các nốt hợp âm lần lượt đi lên đi xuống. Waltz: bass – hợp âm – hợp âm (3/4). Alberti: thấp – cao – giữa – cao, rất hay gặp trong sonata cổ điển.",
        visual: { type: "staff", lh: "C3:e G3:e E3:e G3:e C3:e G3:e E3:e G3:e", caption: "Mẫu Alberti ở tay trái" },
      },
    ],
    exercises: [
      { kind: "piece", pieceId: "arpeggio-c" },
      { kind: "piece", pieceId: "waltz-bass" },
      { kind: "piece", pieceId: "alberti" },
    ],
  },
  {
    id: "minuet",
    level: 3,
    title: "Tác phẩm đầu tiên: Minuet in G",
    goal: "Chơi trọn vẹn một đoạn nhạc cổ điển bằng hai tay.",
    minutes: 30,
    concepts: [
      {
        title: "Kế hoạch luyện",
        body: "Chia bài thành 2 ô nhịp một đoạn, mỗi đoạn lặp 5 lần ở 60% tốc độ rồi mới ghép. Dùng chế độ “Học từng nốt” cho lần đầu, rồi “Chấm điểm” khi đã thuộc.",
      },
    ],
    exercises: [{ kind: "piece", pieceId: "minuet-g" }],
  },
  {
    id: "minor",
    level: 4,
    title: "Điệu thức thứ",
    goal: "Phân biệt trưởng/thứ và chơi gam La thứ.",
    minutes: 25,
    concepts: [
      {
        title: "La thứ là “họ hàng” của Đô trưởng",
        body: "Chung hoá biểu (không dấu hoá) nhưng chủ âm là La. Công thức tự nhiên: T ½ T T ½ T T. Nghe buồn và sâu hơn trưởng.",
        visual: { type: "staff", rh: "A4:q B4:q C5:q D5:q | E5:q F5:q G5:q A5:q", caption: "Gam La thứ tự nhiên" },
      },
    ],
    exercises: [{ kind: "piece", pieceId: "a-minor-scale" }],
  },
  {
    id: "compound",
    level: 4,
    title: "Nhịp 6/8",
    goal: "Cảm nhận nhịp ghép: 2 phách lớn, mỗi phách chia 3.",
    minutes: 25,
    concepts: [
      {
        title: "Đếm 1-la-li 2-la-li",
        body: "Sáu móc đơn chia thành 2 nhóm 3. Phách mạnh ở móc đơn thứ 1 và thứ 4. Metronome của app sẽ click mỗi nốt đen chấm.",
        visual: { type: "staff", rh: "C5:e G4:e E4:e C5:e G4:e E4:e", ts: [6, 8], caption: "6/8 — hai nhóm ba móc đơn" },
      },
    ],
    exercises: [{ kind: "piece", pieceId: "rhythm-68" }],
  },
  {
    id: "prelude",
    level: 4,
    title: "Bach – Prelude in C",
    goal: "Giữ nốt rải đều và tay trái bass vững.",
    minutes: 30,
    concepts: [
      {
        title: "Giữ đều như máy",
        body: "Hợp âm rải liền nhau bằng móc kép. Hãy bắt đầu ở 50% tốc độ, nghe âm thanh từng nốt thật đều và nhìn vào độ lệch chuẩn nhịp (±ms) trong báo cáo.",
      },
    ],
    exercises: [{ kind: "piece", pieceId: "prelude-c" }],
  },
  {
    id: "elise",
    level: 4,
    title: "Beethoven – Für Elise (mở đầu)",
    goal: "Chơi chủ đề quen thuộc với nốt luyến và tay trái rải.",
    minutes: 30,
    concepts: [
      {
        title: "Nhịp 3/8 và nốt lấy đà",
        body: "Bài bắt đầu bằng hai móc kép lấy đà (Mi – Rê♯), ô nhịp đầu ghi lặng. Giữ tay phải nhẹ và rõ, tay trái rải nhẹ phía dưới.",
      },
    ],
    exercises: [{ kind: "piece", pieceId: "fur-elise" }],
  },
  {
    id: "sight-reading",
    level: 5,
    title: "Đọc nhạc nhanh mỗi ngày",
    goal: "Đọc và chơi ngay một bài lạ — kỹ năng để đọc “tất cả” các bản nhạc.",
    minutes: 15,
    concepts: [
      {
        title: "10 phút mỗi ngày",
        body: "Nhìn trước ô nhịp tiếp theo thay vì nhìn phím. Không dừng lại khi sai — giữ nhịp và đi tiếp. Tăng độ khó dần: tay phải → tay trái → hai tay → hoá biểu mới.",
      },
    ],
    exercises: [{ kind: "link", href: "/reading", label: "Mở bài tập đọc nhạc nhanh" }],
  },
  {
    id: "own-music",
    level: 6,
    title: "Chơi bất kỳ bản nhạc nào",
    goal: "Nhập MIDI/MusicXML (MuseScore, IMSLP…) và luyện với đầy đủ công cụ chấm điểm.",
    minutes: 20,
    concepts: [
      {
        title: "Thư viện của bạn",
        body: "Xuất file .mid hoặc .musicxml/.mxl từ MuseScore, Finale, Sibelius hoặc tải từ các nguồn nhạc công cộng, rồi nhập vào Thư viện. Bản PDF cần chuyển sang .mxl bằng Audiveris trước (xem Thư viện → Nhập nhạc). Danh mục công khai trên GitHub Pages cũng có thể thêm bằng URL.",
      },
    ],
    exercises: [{ kind: "link", href: "/library", label: "Mở Thư viện" }],
  },
];

export const LESSON_BY_ID: Record<string, Lesson> = Object.fromEntries(LESSONS.map((l) => [l.id, l]));

export function nextLessonAfter(id: string): Lesson | undefined {
  const i = LESSONS.findIndex((l) => l.id === id);
  return i >= 0 ? LESSONS[i + 1] : undefined;
}

export const drillStatKey = (id: string) => `drill:${id}`;

/** Điều kiện hoàn thành: mọi bài piece ≥70, mọi drill ≥80. */
export function lessonProgress(lesson: Lesson, pieces: Record<string, { best: number }>, done: string[]) {
  const items = lesson.exercises.filter((e) => e.kind !== "link");
  const ok = items.filter((e) =>
    e.kind === "piece" ? (pieces[e.pieceId]?.best ?? 0) >= 70 : e.kind === "drill" ? (pieces[drillStatKey(e.drill.id)]?.best ?? 0) >= 80 : true,
  ).length;
  const manual = done.includes(lesson.id);
  const total = items.length;
  return { ok, total, complete: manual || (total > 0 && ok === total) };
}
