import { expect, it } from "vitest";
import { createJobFormSchema, createJobSchema } from "./schemas";

it("uses a zero frame start; rejects inverted bounds and same-person assignment", () => {
  const input = {
    taskId: crypto.randomUUID(),
    name: " Job ",
    frameEnd: 40,
    annotatorId: "a",
    qcId: "b",
  };
  expect(createJobSchema.parse(input)).toEqual({
    ...input,
    name: "Job",
    frameStart: 0,
  });
  for (const invalid of [
    { taskId: undefined },
    { taskId: "invalid" },
    { frameStart: -1 },
    { frameStart: 41 },
    { frameEnd: 1.5 },
    { frameEnd: 2147483648 },
    { qcId: "a" },
  ]) {
    expect(createJobSchema.safeParse({ ...input, ...invalid }).success).toBe(
      false,
    );
  }
});

it("converts frame quantity to inclusive zero-based bounds and preserves object quantity", () => {
  const input = {
    taskId: crypto.randomUUID(),
    name: " Job ",
    objectCount: 10,
    frameCount: 100,
    annotatorId: "a",
    qcId: "b",
  };
  expect(createJobFormSchema.parse(input)).toEqual({
    taskId: input.taskId,
    name: "Job",
    objectCount: 10,
    frameStart: 0,
    frameEnd: 99,
    annotatorId: "a",
    qcId: "b",
  });
  expect(createJobFormSchema.parse({ ...input, frameCount: 1 }).frameEnd).toBe(
    0,
  );
  for (const field of ["objectCount", "frameCount"] as const) {
    for (const value of [undefined, NaN, 0, -1, 1.5, 2147483648]) {
      expect(
        createJobFormSchema.safeParse({ ...input, [field]: value }).success,
      ).toBe(false);
    }
  }
  expect(createJobFormSchema.safeParse({ ...input, qcId: "a" }).success).toBe(
    false,
  );
  expect(
    createJobSchema.safeParse({
      ...createJobFormSchema.parse(input),
      objectCount: -1,
    }).success,
  ).toBe(false);
});
