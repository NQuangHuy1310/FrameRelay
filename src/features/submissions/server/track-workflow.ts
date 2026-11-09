import "server-only";
import { randomUUID } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { requireSession } from "@/features/auth/server/session";
import { recordActivity } from "@/features/activity/server/write-contract";
import { lockJob } from "@/features/jobs/server/access";
import {
  markTrackCompleted,
  readCompletedTracks,
  markTracksSubmitted,
} from "@/features/jobs/server/completion-contract";
import { updateBatchSettings } from "@/features/jobs/server/batch-contract";
import {
  completionInputSchema,
  sendCompletedInputSchema,
} from "@/features/jobs/workflow-schemas";
import { getDatabase } from "@/shared/server/db";
import type { DatabaseTransaction } from "@/shared/server/db/types";
import { sendSubmission } from "./send-contract";
import { submissions } from "./schema";

export async function completeTrack(
  headers: Headers,
  inputJob: unknown,
  inputTrack: unknown,
  input: unknown,
) {
  const { user } = await requireSession(headers);
  const jobId = z.uuid().parse(inputJob);
  const trackId = z.uuid().parse(inputTrack);
  const values = completionInputSchema.parse(input);
  return getDatabase().transaction(async (tx) => {
    const access = await lockJob(tx, user.id, jobId);
    const { track, changed, before } = await markTrackCompleted(
      tx,
      user.id,
      jobId,
      trackId,
      values,
    );
    if (changed)
      await recordActivity(tx, {
        groupId: access.job.groupId,
        jobId,
        actorId: user.id,
        subjectId: trackId,
        action: "track.completed",
        before: {
          state: before.annotationState,
          revision: before.revision,
          readyRanges: before.readyRanges,
        },
        after: {
          state: track.annotationState,
          readyRanges: track.readyRanges,
          revision: track.revision,
          trackKey: track.trackKey,
        },
      });
    if (changed) await sendReadyTracks(tx, user.id, jobId, false, randomUUID());
    return { ok: true };
  });
}

export async function sendCompletedTracks(
  headers: Headers,
  inputJob: unknown,
  input: unknown,
) {
  const { user } = await requireSession(headers);
  const jobId = z.uuid().parse(inputJob);
  const { idempotencyKey } = sendCompletedInputSchema.parse(input);
  return getDatabase().transaction(async (tx) => {
    await lockJob(tx, user.id, jobId);
    await sendReadyTracks(tx, user.id, jobId, true, idempotencyKey);
    return { ok: true };
  });
}

async function sendReadyTracks(
  tx: DatabaseTransaction,
  userId: string,
  jobId: string,
  force: boolean,
  key: string,
) {
  const { access, items } = await readCompletedTracks(tx, userId, jobId);
  const [existing] = await tx
    .select({ id: submissions.id })
    .from(submissions)
    .where(
      and(
        eq(submissions.jobId, jobId),
        eq(submissions.annotatorId, userId),
        eq(submissions.idempotencyKey, key),
      ),
    );
  if (
    existing ||
    !items.length ||
    (!force && items.length < access.job.qcBatchSize)
  )
    return;
  let batch: typeof items = [];
  let ranges = 0;
  let batchKey = key;
  for (const item of items) {
    if (ranges + item.ranges.length > 200) {
      await sendSubmission(tx, userId, jobId, {
        idempotencyKey: batchKey,
        items: batch,
      });
      batchKey = randomUUID();
      batch = [];
      ranges = 0;
    }
    batch.push(item);
    ranges += item.ranges.length;
  }
  if (batch.length)
    await sendSubmission(tx, userId, jobId, {
      idempotencyKey: batchKey,
      items: batch,
    });
  await markTracksSubmitted(
    tx,
    userId,
    jobId,
    items.map((item) => item.trackId),
  );
}

export async function setJobBatchSettings(
  headers: Headers,
  inputJob: unknown,
  input: unknown,
) {
  const { user } = await requireSession(headers);
  const jobId = z.uuid().parse(inputJob);
  return getDatabase().transaction(async (tx) => {
    await lockJob(tx, user.id, jobId);
    const { before, job, changed } = await updateBatchSettings(
      tx,
      user.id,
      jobId,
      input,
    );
    if (changed)
      await recordActivity(tx, {
        groupId: job.groupId,
        jobId,
        actorId: user.id,
        subjectId: jobId,
        action: "job.batch.updated",
        before: {
          qcBatchSize: before.qcBatchSize,
          revision: before.workflowRevision,
        },
        after: { qcBatchSize: job.qcBatchSize, revision: job.workflowRevision },
      });
    return { ok: true };
  });
}
