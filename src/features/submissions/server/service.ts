import "server-only";
import { z } from "zod";
import { requireSession } from "@/features/auth/server/session";
import { getDatabase } from "@/shared/server/db";
import { sendSubmission } from "./send-contract";

export async function createSubmission(
  headers: Headers,
  inputJob: unknown,
  input: unknown,
) {
  const { user } = await requireSession(headers);
  const jobId = z.uuid().parse(inputJob);
  return getDatabase().transaction((tx) =>
    sendSubmission(tx, user.id, jobId, input),
  );
}
