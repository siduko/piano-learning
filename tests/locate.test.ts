import { describe, expect, it } from "vitest";
import { LESSONS } from "../src/lib/curriculum";
import { describeKey, directions } from "../src/lib/music/locate";
import { nextLesson } from "../src/lib/recommend";

describe("chỉ đường trên đàn", () => {
  it("mô tả theo nhóm phím đen và phím Đô tính từ trái", () => {
    expect(describeKey(60)).toContain("Đô thứ 4");
    expect(describeKey(52)).toBe("phím trắng ngay bên phải nhóm 2 phím đen, sau phím Đô thứ 3 tính từ trái");
    expect(describeKey(21)).toContain("sát mép trái");
  });

  it("đếm phím trắng, phím đen và quãng tám", () => {
    expect(directions(60, 64)).toBe("sang phải 2 phím trắng");
    expect(directions(64, 60)).toBe("sang trái 2 phím trắng");
    expect(directions(60, 61)).toBe("sang phải 1 phím (tính cả phím đen)");
    expect(directions(72, 48)).toBe("sang trái 2 quãng tám");
  });
});

describe("học tiếp", () => {
  it("ưu tiên bài đang dở, bài đã xong thì bỏ qua", () => {
    expect(nextLesson({}, [], "meter")?.id).toBe("meter");
    expect(nextLesson({}, ["meter"], "meter")?.id).toBe(LESSONS[0].id);
    expect(nextLesson({}, [], null)?.id).toBe(LESSONS[0].id);
  });
});
