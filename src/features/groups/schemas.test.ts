import { describe, expect, it } from "vitest";
import {
  addMemberSchema,
  changeMemberRolesSchema,
  createGroupSchema,
} from "./schemas";

describe("exclusive group roles", () => {
  it("rejects overlapping initial roles after email normalization", () => {
    const result = createGroupSchema.safeParse({
      name: "Team",
      annotatorEmails: [" Person@example.test "],
      qcEmails: ["person@example.test"],
    });
    expect(result.success).toBe(false);
    if (!result.success)
      expect(result.error.issues.map((issue) => issue.path[0])).toEqual([
        "annotatorEmails",
        "qcEmails",
      ]);
  });

  it("accepts separate roles and keeps name-only creation compatible", () => {
    expect(createGroupSchema.safeParse({ name: "Team" }).success).toBe(true);
    expect(
      createGroupSchema.safeParse({
        name: "Team",
        annotatorEmails: ["a@example.test"],
        qcEmails: ["b@example.test"],
      }).success,
    ).toBe(true);
  });

  it("rejects dual roles when adding or changing members", () => {
    expect(
      addMemberSchema.safeParse({
        email: "a@example.test",
        annotator: true,
        qc: true,
      }).success,
    ).toBe(false);
    expect(
      changeMemberRolesSchema.safeParse({ annotator: true, qc: true }).success,
    ).toBe(false);
    expect(
      changeMemberRolesSchema.safeParse({ annotator: false, qc: false })
        .success,
    ).toBe(true);
  });
});
