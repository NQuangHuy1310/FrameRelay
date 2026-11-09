import { describe, expect, it } from "vitest";
import {
  changePasswordSchema,
  loginSchema,
  registrationSchema,
  seedAccountsSchema,
} from "./schemas";

describe("account input", () => {
  it("validates registration length and normalizes email without altering password", () => {
    const input = {
      name: " Người dùng ",
      email: "USER@example.test",
      password: " a-long-password ",
    };
    expect(registrationSchema.parse(input)).toEqual({
      ...input,
      name: "Người dùng",
      email: "user@example.test",
    });
    expect(
      registrationSchema.safeParse({ ...input, password: "short" }).success,
    ).toBe(false);
    expect(registrationSchema.safeParse({ ...input, name: " " }).success).toBe(
      false,
    );
    expect(
      loginSchema.safeParse({ email: "invalid", password: "some-password" })
        .success,
    ).toBe(false);
  });
  it("refuses duplicate seed accounts and requires at least two valid users", () => {
    const account = {
      name: "Test",
      email: "user@example.test",
      password: "long-password",
    };
    expect(seedAccountsSchema.safeParse([account]).success).toBe(false);
    expect(
      seedAccountsSchema.safeParse([
        account,
        { ...account, email: "USER@example.test" },
      ]).success,
    ).toBe(false);
    expect(
      seedAccountsSchema.safeParse([
        account,
        { ...account, email: "other@example.test" },
      ]).success,
    ).toBe(true);
  });
});

describe("password changes", () => {
  const values = {
    currentPassword: "old-password-123",
    newPassword: " new-password-123 ",
    confirmPassword: " new-password-123 ",
  };
  it("preserves password whitespace and accepts matching new passwords", () => {
    expect(changePasswordSchema.parse(values)).toEqual(values);
  });
  it("requires the current password and rejects mismatched, short, long or reused passwords", () => {
    for (const invalid of [
      { ...values, currentPassword: "" },
      { ...values, confirmPassword: "different-password" },
      { ...values, newPassword: "short", confirmPassword: "short" },
      {
        ...values,
        newPassword: "a".repeat(129),
        confirmPassword: "a".repeat(129),
      },
      {
        ...values,
        newPassword: values.currentPassword,
        confirmPassword: values.currentPassword,
      },
    ])
      expect(changePasswordSchema.safeParse(invalid).success).toBe(false);
  });
});
