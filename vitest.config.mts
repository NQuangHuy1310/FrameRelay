import { defineConfig } from "vitest/config";
export default defineConfig({ test: { include: ["tests/*.test.ts", "src/features/**/*.test.ts", "src/shared/**/*.test.ts"], environment: "node" } });
