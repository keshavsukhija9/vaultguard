import { describe, expect, it } from "vitest";
import { parseDeadlineMinutes } from "@/lib/deadline";

describe("parseDeadlineMinutes", () => {
  it("uses default for NaN, negative, zero, empty", () => {
    expect(parseDeadlineMinutes("x", 1440)).toBe(1440);
    expect(parseDeadlineMinutes("", 99)).toBe(99);
    expect(parseDeadlineMinutes(-1)).toBe(1440);
    expect(parseDeadlineMinutes(0)).toBe(1440);
    expect(parseDeadlineMinutes(Number.NaN)).toBe(1440);
  });

  it("floors positive finite numbers", () => {
    expect(parseDeadlineMinutes(60.9)).toBe(60);
    expect(parseDeadlineMinutes("120")).toBe(120);
  });
});
