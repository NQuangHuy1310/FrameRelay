import assert from "node:assert/strict";
import test from "node:test";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { createAuth } from "../../src/features/auth/server/create-auth";

const baseURL = "http://localhost:3000";

function request(path: string, body?: object, cookie?: string) {
  const headers = new Headers({ origin: baseURL });
  if (body) headers.set("content-type", "application/json");
  if (cookie) headers.set("cookie", cookie);
  return new Request(`${baseURL}/api/auth/${path}`, {
    method: body ? "POST" : "GET",
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
}

async function checkProfileUpdates(
  auth: ReturnType<typeof createAuth>,
  cookies: string[],
) {
  assert.equal(
    (await auth.handler(request("update-user", { name: "Anonymous" }))).status,
    401,
  );
  for (const name of ["   ", "a".repeat(101), 42]) {
    assert.equal(
      (await auth.handler(request("update-user", { name }, cookies[0]))).status,
      400,
    );
  }
  const other = await auth.api.getSession({
    headers: new Headers({ cookie: cookies[1] }),
  });
  assert.ok(other);
  const result = await auth.handler(
    request(
      "update-user",
      {
        name: "  Tên mới  ",
        id: other.user.id,
        userId: other.user.id,
      },
      cookies[0],
    ),
  );
  assert.equal(result.status, 200);
  assert.equal(
    (
      await auth.api.getSession({
        headers: new Headers({ cookie: cookies[0] }),
      })
    )?.user.name,
    "Tên mới",
  );
  assert.equal(
    (
      await auth.api.getSession({
        headers: new Headers({ cookie: cookies[1] }),
      })
    )?.user.name,
    other.user.name,
  );
}

test("auth registration, independent sessions, invalid login, expiry and revocation", async () => {
  const url = process.env.TEST_DATABASE_URL;
  assert.ok(url, "Set TEST_DATABASE_URL to a dedicated test database");
  assert.match(new URL(url).pathname, /test/);
  assert.notEqual(url, process.env.DATABASE_URL);
  const pool = new Pool({ connectionString: url });
  const database = drizzle(pool);
  const emails = [0, 1].map(() => `${crypto.randomUUID()}@example.test`);
  const password = crypto.randomUUID();
  const auth = createAuth(database, {
    DATABASE_URL: url,
    BETTER_AUTH_URL: baseURL,
    BETTER_AUTH_SECRET: crypto.randomUUID(),
  });
  try {
    await migrate(database, { migrationsFolder: "./drizzle" });
    await migrate(database, { migrationsFolder: "./drizzle" });
    assert.equal(await auth.api.getSession({ headers: new Headers() }), null);
    for (const email of emails) {
      const signup = await auth.handler(
        request("sign-up/email", { name: "Test user", email, password }),
      );
      assert.equal(signup.status, 200);
    }
    const wrong = await auth.handler(
      request("sign-in/email", {
        email: emails[0],
        password: crypto.randomUUID(),
      }),
    );
    assert.equal(wrong.status, 401);
    const cookies: string[] = [];
    for (const email of emails) {
      const login = await auth.handler(
        request("sign-in/email", { email, password }),
      );
      assert.equal(login.status, 200);
      const cookie = login.headers.get("set-cookie")?.split(";")[0];
      assert.ok(cookie);
      cookies.push(cookie);
      assert.equal(
        (await auth.api.getSession({ headers: new Headers({ cookie }) }))?.user
          .email,
        email,
      );
    }
    const stored = await pool.query(
      "SELECT password FROM auth_accounts WHERE user_id IN (SELECT id FROM auth_users WHERE email = ANY($1))",
      [emails],
    );
    assert.equal(stored.rowCount, 2);
    assert.ok(stored.rows.every((row) => row.password !== password));
    await checkProfileUpdates(auth, cookies);
    const logout = await auth.handler(request("sign-out", {}, cookies[0]));
    assert.equal(logout.status, 200);
    assert.equal(
      await auth.api.getSession({
        headers: new Headers({ cookie: cookies[0] }),
      }),
      null,
    );
    assert.ok(
      await auth.api.getSession({
        headers: new Headers({ cookie: cookies[1] }),
      }),
    );
    await pool.query(
      "UPDATE auth_sessions SET expires_at = now() - interval '1 second' WHERE user_id IN (SELECT id FROM auth_users WHERE email = $1)",
      [emails[1]],
    );
    assert.equal(
      await auth.api.getSession({
        headers: new Headers({ cookie: cookies[1] }),
      }),
      null,
    );
    const blocked = await auth.handler(
      request("sign-in/email", { email: emails[0], password }),
    );
    assert.equal(blocked.status, 200);
    const foreign = new Request(`${baseURL}/api/auth/sign-out`, {
      method: "POST",
      headers: {
        origin: "https://foreign.example",
        cookie: cookies[1],
        "content-type": "application/json",
      },
      body: "{}",
    });
    assert.equal((await auth.handler(foreign)).status, 403);
  } finally {
    await pool.query("DELETE FROM auth_users WHERE email = ANY($1)", [emails]);
    await pool.end();
  }
});
