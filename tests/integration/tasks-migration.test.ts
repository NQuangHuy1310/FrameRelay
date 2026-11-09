import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { Pool } from "pg";
import { configureTestEnvironment } from "./auth-context";

const url = configureTestEnvironment();

test("Task migration preserves existing jobs and assigns one Task per populated Group", async () => {
  const pool = new Pool({ connectionString: url });
  const client = await pool.connect();
  const schema = `migration_${crypto.randomUUID().replaceAll("-", "")}`;
  try {
    await client.query("BEGIN");
    await client.query(`CREATE SCHEMA "${schema}"`);
    await client.query(`SET LOCAL search_path TO "${schema}"`);
    await client.query(
      "CREATE TABLE groups (id uuid PRIMARY KEY); CREATE TABLE jobs (id uuid PRIMARY KEY, group_id uuid NOT NULL, name text NOT NULL)",
    );
    const groups = [
      crypto.randomUUID(),
      crypto.randomUUID(),
      crypto.randomUUID(),
    ];
    const jobs = [
      crypto.randomUUID(),
      crypto.randomUUID(),
      crypto.randomUUID(),
    ];
    await client.query("INSERT INTO groups SELECT unnest($1::uuid[])", [
      groups,
    ]);
    for (const [index, id] of jobs.entries()) {
      await client.query("INSERT INTO jobs VALUES ($1, $2, $3)", [
        id,
        groups[index === 2 ? 1 : 0],
        `Job ${index}`,
      ]);
    }
    const migration = await readFile(
      "drizzle/0009_clean_lady_deathstrike.sql",
      "utf8",
    );
    await client.query(migration.replaceAll('"public".', `"${schema}".`));
    const result = await client.query(
      "SELECT j.id, j.name, t.group_id, t.id AS task_id FROM jobs j JOIN tasks t ON t.id = j.task_id ORDER BY j.name",
    );
    assert.deepEqual(
      result.rows.map((row) => row.id),
      jobs,
    );
    assert.equal(result.rows[0].task_id, result.rows[1].task_id);
    assert.notEqual(result.rows[0].task_id, result.rows[2].task_id);
    assert.deepEqual(
      result.rows.map((row) => row.group_id),
      [groups[0], groups[0], groups[1]],
    );
    assert.equal((await client.query("SELECT * FROM tasks")).rowCount, 2);
    await assert.rejects(
      client.query(
        "INSERT INTO jobs (id, group_id, name) VALUES ($1, $2, $3)",
        [crypto.randomUUID(), groups[0], "Missing task"],
      ),
    );
  } finally {
    await client.query("ROLLBACK");
    client.release();
    await pool.end();
  }
});
