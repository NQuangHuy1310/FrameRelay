import "server-only";
import { inArray } from "drizzle-orm";
import { authUser } from "@/features/auth/identity-schema";
import { RequestError } from "@/shared/server/errors";
import type { GroupTransaction } from "./access";

export async function resolveInitialMembers(
  tx: GroupTransaction,
  ownerId: string,
  annotatorEmails: string[],
  qcEmails: string[],
) {
  const annotators = new Set(annotatorEmails);
  const reviewers = new Set(qcEmails);
  const emails = [...new Set([...annotators, ...reviewers])];
  const users = emails.length
    ? await tx
        .select({ id: authUser.id, email: authUser.email })
        .from(authUser)
        .where(inArray(authUser.email, emails))
    : [];
  if (users.length !== emails.length)
    throw new RequestError(
      400,
      "Có email chưa đăng ký tài khoản. Kiểm tra lại danh sách Annotator và QC.",
    );
  const members = new Map([
    [ownerId, { userId: ownerId, annotator: false, qc: false }],
  ]);
  for (const user of users) {
    members.set(user.id, {
      userId: user.id,
      annotator: annotators.has(user.email),
      qc: reviewers.has(user.email),
    });
  }
  return [...members.values()];
}
