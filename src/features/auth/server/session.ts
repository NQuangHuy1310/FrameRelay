import "server-only";
import { RequestError } from "@/shared/server/errors";
import { getAuth } from "./auth";

export async function getSession(headers: Headers) {
  return getAuth().api.getSession({
    headers,
    query: { disableCookieCache: true },
  });
}

export async function requireSession(headers: Headers) {
  const session = await getSession(headers);
  if (!session) throw new AuthenticationError();
  return session;
}

export class AuthenticationError extends RequestError {
  constructor() {
    super(401, "Bạn cần đăng nhập để tiếp tục.");
    this.name = "AuthenticationError";
  }
}
