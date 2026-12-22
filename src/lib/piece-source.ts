import { getImported } from "./import";
import { generateSightReading, parseGenId } from "./music/generator";
import { PIECE_BY_ID } from "./music/pieces";
import type { Piece } from "./music/types";

/** Tìm bản nhạc theo id: dựng sẵn → sinh ngẫu nhiên → thư viện cá nhân (IndexedDB). */
export async function loadPiece(id: string): Promise<Piece | null> {
  if (PIECE_BY_ID[id]) return PIECE_BY_ID[id];
  const gen = parseGenId(id);
  if (gen) return generateSightReading(gen);
  return (await getImported(id)) ?? null;
}
