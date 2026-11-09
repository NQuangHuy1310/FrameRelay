import "server-only";
import { ZodError } from "zod";
import { getServerEnv } from "./env";
import { RequestError } from "./errors";

// Read request-time framework APIs before entering this application error boundary.
export async function respond(action: () => Promise<unknown>) {
  try {
    const result = await action();
    return Response.json(result ?? { ok: true }, {
      headers: { "cache-control": "no-store" },
    });
  } catch (error) {
    const status =
      error instanceof RequestError
        ? error.status
        : error instanceof ZodError
          ? 400
          : 500;
    const message =
      error instanceof RequestError
        ? error.message
        : status === 400
          ? "Dữ liệu không hợp lệ. Kiểm tra lại các trường đã nhập."
          : "Không thể xử lý yêu cầu. Vui lòng thử lại.";
    if (status === 500)
      console.error("Request failed", {
        errorType: error instanceof Error ? error.name : "Unknown",
      });
    return Response.json(
      {
        error: message,
        ...(error instanceof RequestError && status < 500 && error.code
          ? { code: error.code, details: error.details }
          : {}),
      },
      { status, headers: { "cache-control": "no-store" } },
    );
  }
}

export async function readMutation(request: Request) {
  if (
    request.headers.get("origin") !==
    new URL(getServerEnv().BETTER_AUTH_URL).origin
  ) {
    throw new RequestError(403, "Nguồn yêu cầu không hợp lệ.");
  }
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    throw new RequestError(415, "Yêu cầu phải có dữ liệu JSON.");
  }
  const reader = request.body?.getReader();
  if (!reader) throw new RequestError(400, "Thiếu dữ liệu yêu cầu.");
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > 32 * 1024)
        throw new RequestError(413, "Dữ liệu yêu cầu quá lớn.");
      chunks.push(value);
    }
    const body = Buffer.concat(chunks).toString("utf8");
    try {
      return JSON.parse(body) as unknown;
    } catch {
      throw new RequestError(400, "Dữ liệu JSON không hợp lệ.");
    }
  } finally {
    await reader.cancel();
    reader.releaseLock();
  }
}
