import "server-only";
import { and, eq, inArray } from "drizzle-orm";
import { getDatabase } from "@/shared/server/db";
import { authUser } from "@/features/auth/identity-schema";
import { RequestError } from "@/shared/server/errors";
import {
  lockGroup,
  readMembership,
  requireGroupAccess,
  requireOwner,
  type GroupTransaction,
} from "./access";
import { memberships } from "./schema";

// Call inside the caller's transaction before inserting the owning Job.
export async function reserveAssignments(
  tx: GroupTransaction,
  groupId: string,
  actorId: string,
  annotatorId: string,
  qcId: string,
) {
  await lockGroup(tx, groupId);
  requireOwner(await readMembership(tx, groupId, actorId));
  if (annotatorId === qcId)
    throw new RequestError(
      400,
      "Annotator và QC của Job phải là hai người khác nhau.",
    );
  const members = await tx
    .select()
    .from(memberships)
    .where(
      and(
        eq(memberships.groupId, groupId),
        inArray(memberships.userId, [annotatorId, qcId]),
      ),
    );
  const annotator = members.find(
    (member) => member.userId === annotatorId && member.annotator,
  );
  const qc = members.find((member) => member.userId === qcId && member.qc);
  if (!annotator || !qc)
    throw new RequestError(
      400,
      "Cặp được gán phải có đúng vai trò và còn thuộc nhóm.",
    );
  await tx
    .update(memberships)
    .set({ hasAssignments: true })
    .where(inArray(memberships.id, [annotator.id, qc.id]));
  return { annotatorMembershipId: annotator.id, qcMembershipId: qc.id };
}

export async function getAssignmentPeople(
  headers: Headers,
  groupId: string,
  memberIds: string[],
) {
  await requireGroupAccess(headers, groupId);
  return getDatabase()
    .select({ id: memberships.id, userId: authUser.id, name: authUser.name })
    .from(memberships)
    .innerJoin(authUser, eq(authUser.id, memberships.userId))
    .where(
      and(eq(memberships.groupId, groupId), inArray(memberships.id, memberIds)),
    );
}

export async function readAssignedRecipient(
  tx: GroupTransaction,
  actorId: string,
  groupId: string,
  memberId: string,
  role: "annotator" | "qc",
) {
  await readMembership(tx, groupId, actorId);
  const [member] = await tx
    .select()
    .from(memberships)
    .where(and(eq(memberships.groupId, groupId), eq(memberships.id, memberId)));
  if (!member?.[role])
    throw new RequestError(400, "Người được gán không còn có vai trò hợp lệ.");
  return member.userId;
}
