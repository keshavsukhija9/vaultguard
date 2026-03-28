import { describe, expect, it } from "vitest";
import { isLikelyUuid } from "@/lib/uuid";

describe("isLikelyUuid", () => {
  it("accepts canonical lowercase UUID", () => {
    expect(isLikelyUuid("550e8400-e29b-41d4-a716-446655440000")).toBe(true);
  });

  it("accepts uppercase", () => {
    expect(isLikelyUuid("550E8400-E29B-41D4-A716-446655440000")).toBe(true);
  });

  it("rejects garbage and partial", () => {
    expect(isLikelyUuid("")).toBe(false);
    expect(isLikelyUuid("not-a-uuid")).toBe(false);
    expect(isLikelyUuid("550e8400-e29b-41d4-a716")).toBe(false);
    expect(isLikelyUuid("xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx")).toBe(false);
  });
});
