import { z } from "zod";

export const noteRoleSchema = z.enum(["annotator", "qc"]);
export const trackNoteInputSchema = z
  .object({
    role: noteRoleSchema,
    content: z.string().max(1000, "Ghi chú tối đa 1000 ký tự.").trim(),
    revision: z.number().int().nonnegative(),
  })
  .strict();
export const trackNoteSchema = z.object({
  ...trackNoteInputSchema.shape,
  trackId: z.uuid(),
});
export type TrackNote = z.infer<typeof trackNoteSchema>;
export type TrackNoteInput = z.infer<typeof trackNoteInputSchema>;
