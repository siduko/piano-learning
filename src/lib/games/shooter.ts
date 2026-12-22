/** Game bắn nốt — thuần, không đụng DOM. x: 1 = mép phải, 0 = chạm khoá nhạc. */

export type ClefMode = "treble" | "bass" | "both";

const TREBLE = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79];
const BASS = [43, 45, 47, 48, 50, 52, 53, 55, 57, 59];
export const POOLS: Record<ClefMode, number[]> = { treble: TREBLE, bass: BASS, both: [...BASS, ...TREBLE] };

export const LIVES = 3;

export interface Flyer {
  id: number;
  midi: number;
  x: number;
}

export interface ShooterState {
  flyers: Flyer[];
  score: number;
  lives: number;
  wait: number;
  nextId: number;
}

export const newShooter = (): ShooterState => ({ flyers: [], score: 0, lives: LIVES, wait: 0, nextId: 1 });

/** phần màn hình mỗi giây */
export const speedFor = (score: number) => 0.09 + Math.min(score, 60) * 0.003;
/** giây giữa hai nốt */
export const gapFor = (score: number) => Math.max(0.9, 2.4 - score * 0.04);

export function tickShooter(s: ShooterState, dt: number, pool: number[], rng = Math.random): ShooterState {
  if (s.lives <= 0) return s;
  const moved = s.flyers.map((f) => ({ ...f, x: f.x - speedFor(s.score) * dt }));
  const flyers = moved.filter((f) => f.x > 0);
  const lives = Math.max(0, s.lives - (moved.length - flyers.length));
  let { wait, nextId } = s;
  wait -= dt;
  if (wait <= 0 || flyers.length === 0) {
    flyers.push({ id: nextId++, midi: pool[Math.floor(rng() * pool.length)], x: 1 });
    wait = gapFor(s.score);
  }
  return { ...s, flyers, lives, wait, nextId };
}

export function shoot(s: ShooterState, midi: number): { state: ShooterState; hit: Flyer | null } {
  if (s.lives <= 0) return { state: s, hit: null };
  const hit = s.flyers.filter((f) => f.midi === midi).sort((a, b) => a.x - b.x)[0] ?? null;
  if (!hit) return { state: s, hit };
  return { state: { ...s, flyers: s.flyers.filter((f) => f !== hit), score: s.score + 1 }, hit };
}
