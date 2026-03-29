import { describe, expect, it } from "vitest";
import { isPostgresUniqueViolation } from "@/lib/pg-errors";

describe("isPostgresUniqueViolation", () => {
  it("detects 23505", () => {
    expect(isPostgresUniqueViolation({ code: "23505" })).toBe(true);
    expect(isPostgresUniqueViolation({ code: "23503" })).toBe(false);
    expect(isPostgresUniqueViolation(null)).toBe(false);
  });
});
