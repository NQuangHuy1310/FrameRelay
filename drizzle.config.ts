import "dotenv/config";
import { defineConfig } from "drizzle-kit";
export default defineConfig({
  dialect: "postgresql",
  schema: [
    "./src/shared/server/db/schema.ts",
    "./src/features/auth/server/schema.ts",
    "./src/features/groups/server/schema.ts",
    "./src/features/jobs/server/schema.ts",
    "./src/features/notifications/server/schema.ts",
    "./src/features/activity/server/schema.ts",
    "./src/features/submissions/server/schema.ts",
    "./src/features/qc-matrix/server/schema.ts",
  ],
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});
