import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { isMockMode } from "@/lib/config";

describe("isMockMode", () => {
  const key = "NEXT_PUBLIC_MOCK_MODE";
  let snapshot: string | undefined;

  beforeEach(() => {
    snapshot = process.env[key];
  });

  afterEach(() => {
    if (snapshot === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = snapshot;
    }
  });

  it("is false when unset", () => {
    delete process.env[key];
    expect(isMockMode()).toBe(false);
  });

  it("accepts true, 1, yes (case-insensitive) and trims", () => {
    for (const v of ["true", "TRUE", "1", "yes", " Yes "]) {
      process.env[key] = v;
      expect(isMockMode()).toBe(true);
    }
  });

  it("rejects random strings", () => {
    process.env[key] = "false";
    expect(isMockMode()).toBe(false);
    process.env[key] = "0";
    expect(isMockMode()).toBe(false);
  });
});
