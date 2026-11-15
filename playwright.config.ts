import { defineConfig, devices } from "@playwright/test";

const auth = process.env.AUTH_E2E === "1";
const workQueue = process.env.WORK_QUEUE_PROTOTYPE === "1";
const prototype = process.env.MATRIX_PROTOTYPE === "1";
const baseURL =
  process.env.PLAYWRIGHT_BASE_URL ??
  (workQueue
    ? "http://127.0.0.1:3110"
    : prototype
      ? "http://127.0.0.1:3108"
      : "http://127.0.0.1:3109");
export default defineConfig({
  testDir: "./tests/e2e",
  globalSetup: auth ? "./tests/e2e/auth-setup.ts" : undefined,
  fullyParallel: !prototype,
  workers: prototype ? 1 : undefined,
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    {
      name: "narrow",
      use: { ...devices["iPhone 13"], defaultBrowserType: "chromium" },
    },
  ],
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        command: workQueue
          ? "pnpm exec tsx scripts/work-queue-prototype.mts"
          : prototype
            ? "pnpm exec tsx scripts/matrix-prototype.mts"
            : "pnpm dev:next --hostname 127.0.0.1 --port 3109",
        url: baseURL,
        env: {
          FRAMERELAY_E2E: "1",
          ...(auth
            ? {
                DATABASE_URL: process.env.TEST_DATABASE_URL ?? "",
                BETTER_AUTH_URL: baseURL,
                BETTER_AUTH_SECRET: crypto.randomUUID(),
              }
            : {}),
        },
        reuseExistingServer: false,
        timeout: 120_000,
        gracefulShutdown:
          prototype || workQueue
            ? { signal: "SIGTERM", timeout: 5000 }
            : undefined,
      },
});
