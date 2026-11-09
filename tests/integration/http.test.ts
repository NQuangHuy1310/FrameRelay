import assert from "node:assert/strict";
import test from "node:test";
import { configureTestEnvironment } from "./auth-context";

configureTestEnvironment();

test("HTTP mutation boundary enforces origin, content type, bounded bytes and valid JSON", async () => {
  const { readMutation, respond } =
    await import("../../src/shared/server/http");
  const { requireSession } =
    await import("../../src/features/auth/server/session");
  function request(
    body: string,
    origin = "http://localhost:3000",
    contentType = "application/json",
  ) {
    return new Request("http://localhost:3000/api/groups", {
      method: "POST",
      headers: { origin, "content-type": contentType },
      body,
    });
  }
  assert.deepEqual(await readMutation(request('{"name":"Test"}')), {
    name: "Test",
  });
  await assert.rejects(readMutation(request("{}", "https://foreign.example")), {
    status: 403,
  });
  await assert.rejects(
    readMutation(request("{}", "http://localhost:3000", "text/plain")),
    { status: 415 },
  );
  await assert.rejects(readMutation(request("x".repeat(32769))), {
    status: 413,
  });
  await assert.rejects(readMutation(request("{")), { status: 400 });
  const response = await respond(() => requireSession(new Headers()));
  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), {
    error: "Bạn cần đăng nhập để tiếp tục.",
  });
  assert.equal(response.headers.get("cache-control"), "no-store");
  const failure = await respond(async () => {
    throw new Error("Internal path and SQL must stay private");
  });
  assert.equal(failure.status, 500);
  assert.equal((await failure.text()).includes("Internal path"), false);
});
