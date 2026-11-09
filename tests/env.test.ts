import { describe, expect, it } from "vitest";
import { serverEnvSchema } from "../src/shared/config/env-schema";
describe("server configuration boundary", () => {
  const valid = {
    DATABASE_URL: "postgresql://app:password@localhost/app",
    BETTER_AUTH_SECRET: "a".repeat(32),
    BETTER_AUTH_URL: "http://localhost:3000",
  };
  it("rejects missing secrets, non-Postgres URLs and short secrets", () => {
    expect(serverEnvSchema.safeParse({}).success).toBe(false);
    expect(
      serverEnvSchema.safeParse({
        ...valid,
        DATABASE_URL: "https://example.com",
      }).success,
    ).toBe(false);
    expect(
      serverEnvSchema.safeParse({ ...valid, BETTER_AUTH_SECRET: "short" })
        .success,
    ).toBe(false);
  });
  it("accepts valid local configuration", () => {
    expect(serverEnvSchema.parse(valid)).toEqual(valid);
  });
});
