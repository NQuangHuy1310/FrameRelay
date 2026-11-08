import "server-only";
import { and, eq, inArray } from "drizzle-orm";
import { RequestError } from "@/shared/server/errors";
import { lockGroup, readMembership, requireOwner, type GroupTransaction } from "./access";
import { memberships } from "./schema";

// Call inside the caller's transaction before inserting the owning Job.
export async function reserveAssignments(
  tx: GroupTransaction, groupId: string, actorId: string, annotatorId: string, qcId: string,
) {
  await lockGroup(tx, groupId);
  requireOwner(await readMembership(tx, groupId, actorId));
  if (annotatorId === qcId) throw new RequestError(400, "Annotator và QC của Job phải là hai người khác nhau.");
  const members = await tx.select().from(memberships).where(and(
    eq(memberships.groupId, groupId), inArray(memberships.userId, [annotatorId, qcId]),
  ));
  const annotator = members.find((member) => member.userId === annotatorId && member.annotator);
  const qc = members.find((member) => member.userId === qcId && member.qc);
  if (!annotator || !qc) throw new RequestError(400, "Cặp được gán phải có đúng vai trò và còn thuộc nhóm.");
  await tx.update(memberships).set({ hasAssignments: true }).where(inArray(memberships.id, [annotator.id, qc.id]));
  return { annotatorMembershipId: annotator.id, qcMembershipId: qc.id };
}
