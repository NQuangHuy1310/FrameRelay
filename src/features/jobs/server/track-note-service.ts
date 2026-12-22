import "server-only";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { requireSession } from "@/features/auth/server/session";
import { recordActivity } from "@/features/activity/server/write-contract";
import { getDatabase } from "@/shared/server/db";
import { RequestError } from "@/shared/server/errors";
import { trackNoteInputSchema } from "../note-schemas";
import { lockJob } from "./access";
import { trackNotes, tracks } from "./schema";

export async function updateTrackNote(
  headers: Headers,
  inputJob: unknown,
  inputTrack: unknown,
  input: unknown,
) {
  const { user } = await requireSession(headers);
  const jobId = z.uuid().parse(inputJob);
  const trackId = z.uuid().parse(inputTrack);
  const values = trackNoteInputSchema.parse(input);
  return getDatabase().transaction(async (tx) => {
    const access = await lockJob(tx, user.id, jobId);
    const allowed =
      values.role === "annotator" ? access.isAnnotator : access.isQc;
    if (!allowed)
      throw new RequestError(
        403,
        "Bạn chỉ được sửa ghi chú thuộc vai trò được gán của mình.",
      );
    const [track] = await tx
      .select()
      .from(tracks)
      .where(and(eq(tracks.jobId, jobId), eq(tracks.id, trackId)));
    if (!track) throw new RequestError(404, "Không tìm thấy ID trong Job.");
    const target = and(
      eq(trackNotes.trackId, trackId),
      eq(trackNotes.role, values.role),
    );
    const [before] = await tx.select().from(trackNotes).where(target);
    if ((before?.content ?? "") === values.content)
      return { ok: true, revision: before?.revision ?? 0 };
    if ((before?.revision ?? 0) !== values.revision)
      throw new RequestError(
        409,
        "Ghi chú đã thay đổi. Hãy tải bản mới trước khi sửa tiếp.",
      );
    const next = {
      trackId,
      role: values.role,
      content: values.content,
      revision: values.revision + 1,
    };
    await tx
      .insert(trackNotes)
      .values(next)
      .onConflictDoUpdate({
        target: [trackNotes.trackId, trackNotes.role],
        set: next,
      });
    await recordActivity(tx, {
      groupId: access.job.groupId,
      jobId,
      actorId: user.id,
      subjectId: trackId,
      action: "track.note.updated",
      before: {
        trackKey: track.trackKey,
        role: values.role,
        content: before?.content ?? "",
      },
      after: {
        trackKey: track.trackKey,
        role: values.role,
        content: values.content,
      },
    });
    return { ok: true, revision: next.revision };
  });
}
