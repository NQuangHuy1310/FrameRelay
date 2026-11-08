import { defineConfig, devices } from "@playwright/test";
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3000";
export default defineConfig({ testDir: "./tests/e2e", fullyParallel: true, use: { baseURL, trace: "retain-on-failure" }, projects: [{ name: "desktop", use: { ...devices["Desktop Chrome"] } }, { name: "narrow", use: { ...devices["iPhone 13"], defaultBrowserType: "chromium" } }], webServer: process.env.PLAYWRIGHT_BASE_URL ? undefined : { command: "pnpm dev --hostname 127.0.0.1", url: baseURL, reuseExistingServer: !process.env.CI } });
