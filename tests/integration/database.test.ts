import "dotenv/config";
import assert from "node:assert/strict";
import test from "node:test";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
test("migrations are repeatable and infrastructure key is unique", async () => {
  const url = process.env.TEST_DATABASE_URL;
  assert.ok(url, "Set TEST_DATABASE_URL to a dedicated test database");
  assert.match(
    new URL(url).pathname,
    /test/,
    "Refusing a database without test in its name",
  );
  assert.notEqual(
    url,
    process.env.DATABASE_URL,
    "Refusing development database",
  );
  const pool = new Pool({ connectionString: url });
  const key = `test-${crypto.randomUUID()}`;
  try {
    await migrate(drizzle(pool), { migrationsFolder: "./drizzle" });
    await migrate(drizzle(pool), { migrationsFolder: "./drizzle" });
    await pool.query("INSERT INTO infrastructure_checks(key) VALUES ($1)", [
      key,
    ]);
    await assert.rejects(
      pool.query("INSERT INTO infrastructure_checks(key) VALUES ($1)", [key]),
      (error: unknown) => (error as { code: string }).code === "23505",
    );
    assert.equal(
      (
        await pool.query("SELECT key FROM infrastructure_checks WHERE key=$1", [
          key,
        ])
      ).rows[0].key,
      key,
    );
  } finally {
    await pool.query("DELETE FROM infrastructure_checks WHERE key=$1", [key]);
    await pool.end();
  }
});
