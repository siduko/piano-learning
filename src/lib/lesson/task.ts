/** Thử thách trên phím trong từng bước bài học. Hàm thuần, không chạm DOM. */
export type Task =
  /** tìm đủ một trong các nhóm phím, thứ tự tuỳ ý; `reveal` = tô sẵn đáp án */
  | { kind: "find"; prompt: string; options: number[][]; reveal: boolean }
  /** bấm lần lượt từng nốt / cụm nốt */
  | { kind: "play"; prompt: string; steps: number[][] };

export interface TaskState {
  found: number[];
  step: number;
  /** số lần sai liên tiếp */
  wrong: number;
  done: boolean;
}

export const initialTask: TaskState = { found: [], step: 0, wrong: 0, done: false };

function targets(task: Task, s: TaskState): number[] {
  if (task.kind === "play") return task.steps[s.step] ?? [];
  return task.options.find((o) => s.found.every((m) => o.includes(m))) ?? [];
}

export function pressTask(task: Task, s: TaskState, midi: number): TaskState {
  if (s.done || s.found.includes(midi)) return s;
  const goal =
    task.kind === "play"
      ? targets(task, s)
      : task.options.find((o) => [...s.found, midi].every((m) => o.includes(m)));
  if (!goal?.includes(midi)) return { ...s, wrong: s.wrong + 1 };
  const found = [...s.found, midi];
  if (!goal.every((m) => found.includes(m))) return { ...s, found, wrong: 0 };
  if (task.kind === "find") return { ...s, found, wrong: 0, done: true };
  const step = s.step + 1;
  return { found: [], step, wrong: 0, done: step >= task.steps.length };
}

/** Phím cần gợi ý: khi đáp án được tô sẵn hoặc đã sai từ 2 lần. */
export function taskHints(task: Task, s: TaskState): number[] {
  if (s.done) return [];
  if (!(task.kind === "find" && task.reveal) && s.wrong < 2) return [];
  return targets(task, s).filter((m) => !s.found.includes(m));
}
