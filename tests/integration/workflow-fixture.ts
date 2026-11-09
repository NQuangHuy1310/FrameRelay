import { eq, inArray } from "drizzle-orm";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { getDatabase } from "../../src/shared/server/db";
import { authUser } from "../../src/features/auth/identity-schema";
import { createGroup } from "../../src/features/groups/server/service";
import {
  addMember,
  changeMemberRoles,
} from "../../src/features/groups/server/membership-service";
import {
  groups,
  memberships,
} from "../../src/features/groups/assignment-schema";
import { createTask } from "../../src/features/jobs/server/task-service";
import { createJob } from "../../src/features/jobs/server/service";
import { createTrack } from "../../src/features/jobs/server/track-service";
import { jobs, tracks } from "../../src/features/jobs/server/schema";
import { submissions } from "../../src/features/submissions/server/schema";
import { notifications } from "../../src/features/notifications/server/schema";
import { activityEntries } from "../../src/features/activity/server/schema";
import { createTestUser } from "./auth-context";

async function trackedUser(userIds: string[]) {
  const user = await createTestUser();
  userIds.push(user.id);
  return user;
}

async function createFixture(
  db: ReturnType<typeof getDatabase>,
  userIds: string[],
  groupIds: string[],
) {
  const owner = await trackedUser(userIds);
  const qc = await trackedUser(userIds);
  const group = await createGroup(owner.headers, { name: "Workflow test" });
  groupIds.push(group.id);
  const [member] = await db
    .select()
    .from(memberships)
    .where(eq(memberships.groupId, group.id));
  await changeMemberRoles(owner.headers, group.id, member.id, {
    annotator: true,
    qc: false,
  });
  await addMember(owner.headers, group.id, {
    email: qc.email,
    annotator: false,
    qc: true,
  });
  const task = await createTask(owner.headers, group.id, {
    name: "Workflow task",
  });
  const job = await createJob(owner.headers, group.id, {
    taskId: task.id,
    name: "Workflow job",
    frameEnd: 99,
    annotatorId: owner.id,
    qcId: qc.id,
  });
  const track = await createTrack(owner.headers, job.id, {
    trackKey: "5",
    ranges: [{ start: 20, end: 60 }],
  });
  return {
    db,
    owner,
    qc,
    group,
    job,
    track,
    newUser: () => trackedUser(userIds),
  };
}
export type WorkflowFixture = Awaited<ReturnType<typeof createFixture>>;

export async function withWorkflowFixture(
  run: (fixture: WorkflowFixture) => Promise<void>,
) {
  const db = getDatabase();
  const userIds: string[] = [];
  const groupIds: string[] = [];
  try {
    await migrate(db, { migrationsFolder: "./drizzle" });
    await run(await createFixture(db, userIds, groupIds));
  } finally {
    if (groupIds.length) {
      await db
        .delete(notifications)
        .where(inArray(notifications.groupId, groupIds));
      await db
        .delete(activityEntries)
        .where(inArray(activityEntries.groupId, groupIds));
      await db
        .delete(submissions)
        .where(inArray(submissions.groupId, groupIds));
      await db
        .delete(tracks)
        .where(
          inArray(
            tracks.jobId,
            db
              .select({ id: jobs.id })
              .from(jobs)
              .where(inArray(jobs.groupId, groupIds)),
          ),
        );
      await db.delete(jobs).where(inArray(jobs.groupId, groupIds));
      await db.delete(groups).where(inArray(groups.id, groupIds));
    }
    for (const id of userIds)
      await db.delete(authUser).where(eq(authUser.id, id));
    await db.$client.end();
  }
}
