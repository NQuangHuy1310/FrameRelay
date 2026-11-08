import { defineConfig, devices } from "@playwright/test";

const prototype = process.env.MATRIX_PROTOTYPE === "1";
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? (prototype ? "http://127.0.0.1:3108" : "http://127.0.0.1:3000");
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: !prototype,
  workers: prototype ? 1 : undefined,
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "narrow", use: { ...devices["iPhone 13"], defaultBrowserType: "chromium" } },
  ],
  webServer: process.env.PLAYWRIGHT_BASE_URL ? undefined : {
    command: prototype ? "pnpm exec tsx scripts/matrix-prototype.mts" : "pnpm dev --hostname 127.0.0.1",
    url: baseURL,
    reuseExistingServer: prototype ? false : !process.env.CI,
    timeout: 120_000,
    gracefulShutdown: prototype ? { signal: "SIGTERM", timeout: 5000 } : undefined,
  },
});
