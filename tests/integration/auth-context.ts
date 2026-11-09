import assert from "node:assert/strict";

export function configureTestEnvironment() {
  const url = process.env.TEST_DATABASE_URL;
  assert.ok(url, "Set TEST_DATABASE_URL to a dedicated test database");
  assert.match(new URL(url).pathname, /test/);
  assert.notEqual(
    url,
    process.env.DATABASE_URL,
    "Refusing development database",
  );
  process.env.DATABASE_URL = url;
  process.env.BETTER_AUTH_URL = "http://localhost:3000";
  process.env.BETTER_AUTH_SECRET = crypto.randomUUID();
  return url;
}

export async function createTestUser() {
  const { getAuth } = await import("../../src/features/auth/server/auth");
  const email = `${crypto.randomUUID()}@example.test`;
  const response = await getAuth().api.signUpEmail({
    body: { name: "Test user", email, password: crypto.randomUUID() },
    asResponse: true,
  });
  assert.equal(response.status, 200);
  const cookie = response.headers.get("set-cookie")?.split(";")[0];
  assert.ok(cookie);
  const body = await response.json();
  return {
    id: body.user.id as string,
    email,
    headers: new Headers({ cookie }),
  };
}
