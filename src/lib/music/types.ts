export type Hand = "right" | "left";

/** Đơn vị thời gian là "beat" = nốt đen (quarter note). */
export interface Note {
  midi: number;
  start: number;
  dur: number;
  hand: Hand;
  /** Ngón tay gợi ý 1-5 (tuỳ chọn). */
  finger?: number;
}

export type Level = 1 | 2 | 3 | 4 | 5 | 6;

export interface Piece {
  id: string;
  title: string;
  composer?: string;
  description?: string;
  level: Level;
  bpm: number;
  /** [số phách, loại nốt] ví dụ [4,4] */
  timeSig: [number, number];
  /** Số dấu hoá theo vòng quãng 5: +n thăng, -n giáng. */
  fifths: number;
  minor?: boolean;
  notes: Note[];
  tags?: string[];
  source: "builtin" | "import" | "catalog" | "generated" | "studio";
}

/** Định dạng file JSON gọn dùng cho thư viện công khai (public/library). */
export interface PieceFile {
  version: 1;
  title: string;
  composer?: string;
  description?: string;
  level: Level;
  bpm: number;
  timeSig: [number, number];
  fifths: number;
  minor?: boolean;
  tags?: string[];
  /** [midi, start, dur, "r"|"l"] */
  notes: [number, number, number, "r" | "l"][];
}

export interface CatalogEntry {
  id: string;
  title: string;
  composer?: string;
  level: Level;
  /** Đường dẫn tương đối so với index.json hoặc URL tuyệt đối. */
  url: string;
  format: "json" | "midi" | "musicxml";
  tags?: string[];
  duration?: number;
}

export interface Catalog {
  version: 1;
  name: string;
  updated?: string;
  pieces: CatalogEntry[];
}
