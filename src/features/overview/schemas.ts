import { z } from "zod";

const count = z.number().int().nonnegative();
export const overviewGroupSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  people: count,
  jobs: count,
  pending: count,
  feedback: count,
  reviewed: count,
});

export const overviewSchema = z.object({
  groups: z.array(overviewGroupSchema),
  people: count,
});

export type OverviewGroup = z.infer<typeof overviewGroupSchema>;
export type Overview = z.infer<typeof overviewSchema>;
