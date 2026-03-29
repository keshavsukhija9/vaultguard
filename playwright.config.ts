import { defineConfig, devices } from "@playwright/test";

/** When set, dev server uses `.env.local` only (run Supabase live smoke separately). */
const useLiveSupabase = process.env.E2E_SUPABASE === "1";

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: "http://127.0.0.1:3000",
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run dev",
    url: "http://127.0.0.1:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 300_000,
    env: {
      ...process.env,
      ...(useLiveSupabase ? {} : { NEXT_PUBLIC_MOCK_MODE: "true" }),
    },
  },
});
