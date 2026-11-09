import { expect, it } from "vitest";
import { notificationPayloadSchema } from "./schemas";
import { activityInputSchema } from "@/features/activity/schemas";

it("accepts only versioned notification payloads and bounded activity snapshots", () => {
  expect(
    notificationPayloadSchema.safeParse({
      version: 1,
      submissionId: crypto.randomUUID(),
    }).success,
  ).toBe(true);
  expect(
    notificationPayloadSchema.safeParse({
      version: 2,
      submissionId: crypto.randomUUID(),
    }).success,
  ).toBe(false);
  expect(
    notificationPayloadSchema.safeParse({
      version: 1,
      submissionId: "untrusted",
    }).success,
  ).toBe(false);
  const input = {
    groupId: crypto.randomUUID(),
    jobId: crypto.randomUUID(),
    actorId: "actor",
    subjectId: crypto.randomUUID(),
    action: "submission.sent",
    before: null,
    after: { text: "a".repeat(17000) },
  };
  expect(activityInputSchema.safeParse(input).success).toBe(false);
});
