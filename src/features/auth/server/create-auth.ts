import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { serverEnvSchema } from "@/shared/config/env-schema";
import * as schema from "./schema";
import { validateProfileUpdate } from "./profile-validation";

export function createAuth<TSchema extends Record<string, unknown>>(
  database: NodePgDatabase<TSchema>,
  configuration: unknown,
) {
  const env = serverEnvSchema.parse(configuration);
  return betterAuth({
    appName: "FrameRelay",
    baseURL: env.BETTER_AUTH_URL,
    secret: env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(database, {
      provider: "pg",
      schema,
      transaction: true,
    }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 12,
      maxPasswordLength: 128,
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
      cookieCache: { enabled: false },
    },
    databaseHooks: { user: { update: { before: validateProfileUpdate } } },
    trustedOrigins: [new URL(env.BETTER_AUTH_URL).origin],
    advanced: { database: { generateId: () => crypto.randomUUID() } },
    logger: { disabled: true },
    telemetry: { enabled: false },
  });
}
