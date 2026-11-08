import { describe, expect, it } from "vitest";
import { loginSchema, registrationSchema, seedAccountsSchema } from "./schemas";

describe("account input", () => {
  it("validates registration length and normalizes email without altering password", () => {
    const input = { name: " Người dùng ", email: "USER@example.test", password: " a-long-password " };
    expect(registrationSchema.parse(input)).toEqual({ ...input, name: "Người dùng", email: "user@example.test" });
    expect(registrationSchema.safeParse({ ...input, password: "short" }).success).toBe(false);
    expect(registrationSchema.safeParse({ ...input, name: " " }).success).toBe(false);
    expect(loginSchema.safeParse({ email: "invalid", password: "some-password" }).success).toBe(false);
  });
  it("refuses duplicate seed accounts and requires at least two valid users", () => {
    const account = { name: "Test", email: "user@example.test", password: "long-password" };
    expect(seedAccountsSchema.safeParse([account]).success).toBe(false);
    expect(seedAccountsSchema.safeParse([account, { ...account, email: "USER@example.test" }]).success).toBe(false);
    expect(seedAccountsSchema.safeParse([account, { ...account, email: "other@example.test" }]).success).toBe(true);
  });
});
