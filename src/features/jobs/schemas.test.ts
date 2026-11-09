import { expect, it } from "vitest";
import { createJobSchema } from "./schemas";

it("uses a zero frame start; rejects inverted bounds and same-person assignment", () => {
  const input = { name: " Job ", frameEnd: 40, annotatorId: "a", qcId: "b" };
  expect(createJobSchema.parse(input)).toEqual({
    ...input,
    name: "Job",
    frameStart: 0,
  });
  for (const invalid of [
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
