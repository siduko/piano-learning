import { describe, expect, it } from "vitest";
import { initialTask, pressTask, taskHints, type Task } from "../src/lib/lesson/task";
import { staffPosition } from "../src/lib/music/staff-position";
import { reviewQueue } from "../src/lib/review";

const run = (task: Task, keys: number[]) => keys.reduce((s, m) => pressTask(task, s, m), initialTask);

describe("thử thách bài học", () => {
  const find: Task = { kind: "find", prompt: "", options: [[49, 51], [61, 63]], reveal: false };

  it("chấp nhận một trong các nhóm, không trộn nhóm", () => {
    expect(run(find, [63, 61]).done).toBe(true);
    expect(run(find, [49, 63])).toMatchObject({ found: [49], wrong: 1, done: false });
  });

  it("gợi ý sau 2 lần sai", () => {
    expect(taskHints(find, run(find, [60]))).toEqual([]);
    expect(taskHints(find, run(find, [60, 62]))).toEqual([49, 51]);
  });

  it("chơi lần lượt, lặp lại cùng một nốt và cụm nốt", () => {
    const play: Task = { kind: "play", prompt: "", steps: [[60], [60], [64, 67]] };
    expect(run(play, [60]).step).toBe(1);
    expect(run(play, [60, 60, 67, 64]).done).toBe(true);
  });
});

describe("vị trí trên khuông", () => {
  it("Đô giữa nằm dưới dòng 1 khoá Sol", () => expect(staffPosition(60)).toMatchObject({ clef: "treble", step: -2 }));
  it("Sol2 nằm trên dòng 1 khoá Fa", () => expect(staffPosition(43)).toMatchObject({ clef: "bass", step: 0 }));
  it("nốt quá cao được dời quãng tám", () => expect(staffPosition(96)).toMatchObject({ octaves: 1 }));
});

describe("ôn trước khi quên", () => {
  const now = new Date(2026, 5, 10, 12).getTime();
  const stat = (best: number, daysAgo: number) => ({ best, plays: 1, last: now - daysAgo * 86_400_000, stars: 1 as const, bestTempo: 0 });

  it("bỏ bài hôm nay, bài 100 điểm, bài ngẫu nhiên; xếp bài cần ôn trước", () => {
    const q = reviewQueue({ a: stat(90, 2), b: stat(60, 3), c: stat(100, 9), d: stat(50, 0), "gen-1": stat(10, 5) }, now);
    expect(q.map((r) => r.id)).toEqual(["b", "a"]);
  });
});
