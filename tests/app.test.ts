import { describe, expect, it } from "vitest";
import { LATEST_EVENT, resolveEvent, themeRelease } from "../src/lib/events";
import { addStep, quantizeTake, removeLast, type Draft } from "../src/lib/studio/compose";
import { compareVersions, updateState } from "../src/lib/version";

describe("phiên bản", () => {
  it("so sánh theo số, không theo chuỗi", () => {
    expect(compareVersions("0.10.0", "0.9.0")).toBeGreaterThan(0);
    expect(compareVersions("1.0.0", "1.0.0")).toBe(0);
  });
  const cur = { version: "0.4.0", build: "a" };
  it("cùng build thì không có gì mới", () => {
    expect(updateState(cur, { version: "0.4.0", build: "a", minVersion: "0.0.0" })).toBe("latest");
  });
  it("khác build thì có bản mới", () => {
    expect(updateState(cur, { version: "0.4.0", build: "b", minVersion: "0.0.0" })).toBe("available");
  });
  it("thấp hơn minVersion thì bắt buộc", () => {
    expect(updateState(cur, { version: "0.5.0", build: "b", minVersion: "0.5.0" })).toBe("forced");
  });
  it("minVersion đặt nhầm cao hơn bản máy chủ thì không chặn", () => {
    expect(updateState(cur, { version: "0.5.0", build: "b", minVersion: "9.0.0" })).toBe("available");
  });
});

describe("theme sự kiện", () => {
  it("người chưa từng được chuyển thì sang theme mới nhất", () => {
    expect(themeRelease("")).toEqual({ eventTheme: "newyear", themeSeen: "newyear" });
  });
  it("đã chuyển rồi thì giữ lựa chọn của người dùng", () => {
    expect(themeRelease("newyear")).toBeNull();
  });
  it("bản phát hành có theme mới thì chuyển lại", () => {
    expect(themeRelease("noel", "newyear")).toEqual({ eventTheme: "newyear", themeSeen: "newyear" });
  });
  it("lựa chọn không còn tồn tại thì dùng theme mới nhất", () => {
    expect(resolveEvent("classic")).toBe("classic");
    expect(resolveEvent("auto")).toBe(LATEST_EVENT);
  });
});

describe("studio", () => {
  const empty: Draft = { notes: [], end: 0 };
  it("gõ ba nốt đen nối tiếp", () => {
    let d = empty;
    for (const m of [60, 62, 64]) d = addStep(d, [m], 1, "auto");
    expect(d.notes.map((n) => n.start)).toEqual([0, 1, 2]);
    expect(d.end).toBe(3);
  });
  it("hợp âm cùng phách, chia tay ở Đô giữa", () => {
    const d = addStep(empty, [48, 60, 64], 2, "auto");
    expect(d.notes.map((n) => [n.start, n.hand])).toEqual([[0, "left"], [0, "right"], [0, "right"]]);
  });
  it("xoá dấu lặng trước, rồi tới nốt cuối", () => {
    let d = addStep(addStep(empty, [60], 1, "right"), [], 1, "right");
    expect(d.end).toBe(2);
    d = removeLast(d);
    expect([d.end, d.notes.length]).toEqual([1, 1]);
    d = removeLast(d);
    expect([d.end, d.notes.length]).toEqual([0, 0]);
    expect(removeLast(d)).toEqual(d);
  });
  it("lượng tử hoá bản ghi lệch nhịp", () => {
    // 60 bpm: 1 beat = 1000ms; lưới 1/8 = 0.5 beat
    const notes = quantizeTake(
      [
        { type: "on", midi: 60, t: 980 },
        { type: "off", midi: 60, t: 1900 },
        { type: "on", midi: 64, t: 2200 },
      ],
      { bpm: 60, grid: 0.5, startMs: 1000, stopMs: 3000, hand: "auto" },
    );
    expect(notes).toEqual([
      { midi: 60, start: 0, dur: 1, hand: "right" },
      { midi: 64, start: 1, dur: 1, hand: "right" },
    ]);
  });
  it("bỏ nốt đàn lúc đếm vào", () => {
    expect(quantizeTake([{ type: "on", midi: 60, t: 0 }], { bpm: 60, grid: 0.5, startMs: 1000, stopMs: 2000, hand: "auto" })).toEqual([]);
  });
});
