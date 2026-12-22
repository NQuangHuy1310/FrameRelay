import { expect, type Page } from "@playwright/test";
import { Pool } from "pg";

async function post(page: Page, url: string, body: object, origin: string) {
  const response = await page.request.post(url, {
    headers: { origin },
    data: body,
  });
  expect(response.status()).toBe(200);
  return (await response.json()) as { id: string };
}

export async function createWorkflow(
  ownerPage: Page,
  qcEmail: string,
  origin: string,
  objectCount?: number,
) {
  const group = await post(
    ownerPage,
    "/api/groups",
    { name: "Submission group" },
    origin,
  );
  const detail = (await (
    await ownerPage.request.get(`/api/groups/${group.id}`)
  ).json()) as {
    members: { id: string; userId: string }[];
  };
  const owner = detail.members[0];
  const roles = await ownerPage.request.patch(
    `/api/groups/${group.id}/members/${owner.id}`,
    {
      headers: { origin },
      data: { annotator: true, qc: false },
    },
  );
  expect(roles.status()).toBe(200);
  const qcMember = await post(
    ownerPage,
    `/api/groups/${group.id}/members`,
    { email: qcEmail, annotator: false, qc: true },
    origin,
  );
  const updated = (await (
    await ownerPage.request.get(`/api/groups/${group.id}`)
  ).json()) as typeof detail;
  const qc = updated.members.find((member) => member.id === qcMember.id)!;
  const task = await post(
    ownerPage,
    `/api/groups/${group.id}/tasks`,
    { name: "Submission Task" },
    origin,
  );
  const job = await post(
    ownerPage,
    `/api/groups/${group.id}/jobs`,
    {
      taskId: task.id,
      name: "Submission Job",
      frameStart: 0,
      frameEnd: 99,
      objectCount,
      annotatorId: owner.userId,
      qcId: qc.userId,
    },
    origin,
  );
  const track = await post(
    ownerPage,
    `/api/jobs/${job.id}/tracks`,
    { trackKey: "5", ranges: [{ start: 20, end: 60 }] },
    origin,
  );
  const otherTrack = await post(
    ownerPage,
    `/api/jobs/${job.id}/tracks`,
    { trackKey: "7", ranges: [{ start: 30, end: 35 }] },
    origin,
  );
  return {
    groupId: group.id,
    jobId: job.id,
    trackId: track.id,
    otherTrackId: otherTrack.id,
  };
}

export async function cleanupWorkflow(emails: string[]) {
  const pool = new Pool({ connectionString: process.env.TEST_DATABASE_URL });
  try {
    const { rows } = await pool.query(
      "SELECT j.id FROM jobs j JOIN groups g ON g.id=j.group_id JOIN auth_users u ON u.id=g.owner_id WHERE u.email = ANY($1)",
      [emails],
    );
    const ids = rows.map((row) => row.id);
    await pool.query(
      "DELETE FROM notifications WHERE job_id = ANY($1::uuid[])",
      [ids],
    );
    await pool.query(
      "DELETE FROM activity_entries WHERE job_id = ANY($1::uuid[])",
      [ids],
    );
    await pool.query("DELETE FROM submissions WHERE job_id = ANY($1::uuid[])", [
      ids,
    ]);
    await pool.query("DELETE FROM job_tracks WHERE job_id = ANY($1::uuid[])", [
      ids,
    ]);
    await pool.query("DELETE FROM jobs WHERE id = ANY($1::uuid[])", [ids]);
    await pool.query(
      "DELETE FROM groups WHERE owner_id IN (SELECT id FROM auth_users WHERE email = ANY($1))",
      [emails],
    );
    await pool.query("DELETE FROM auth_users WHERE email = ANY($1)", [emails]);
  } finally {
    await pool.end();
  }
}
