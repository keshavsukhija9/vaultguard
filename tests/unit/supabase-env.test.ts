import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { isSupabaseEnvReady } from "@/lib/supabase/env";

describe("isSupabaseEnvReady", () => {
  const urlKey = "NEXT_PUBLIC_SUPABASE_URL";
  const anonKey = "NEXT_PUBLIC_SUPABASE_ANON_KEY";
  let urlSnap: string | undefined;
  let anonSnap: string | undefined;

  beforeEach(() => {
    urlSnap = process.env[urlKey];
    anonSnap = process.env[anonKey];
  });

  afterEach(() => {
    if (urlSnap === undefined) {
      delete process.env[urlKey];
    } else {
      process.env[urlKey] = urlSnap;
    }
    if (anonSnap === undefined) {
      delete process.env[anonKey];
    } else {
      process.env[anonKey] = anonSnap;
    }
  });

  it("is false when URL or key missing", () => {
    delete process.env[urlKey];
    delete process.env[anonKey];
    expect(isSupabaseEnvReady()).toBe(false);
    process.env[urlKey] = "https://x.supabase.co";
    expect(isSupabaseEnvReady()).toBe(false);
  });

  it("is true when URL and anon key present", () => {
    process.env[urlKey] = "https://proj.supabase.co";
    process.env[anonKey] = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test";
    expect(isSupabaseEnvReady()).toBe(true);
  });
});
