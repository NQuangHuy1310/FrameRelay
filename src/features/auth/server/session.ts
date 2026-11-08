import "server-only";
import { getAuth } from "./auth";

export async function getSession(headers: Headers) {
  return getAuth().api.getSession({ headers, query: { disableCookieCache: true } });
}

export async function requireSession(headers: Headers) {
  const session = await getSession(headers);
  if (!session) throw new AuthenticationError();
  return session;
}

export class AuthenticationError extends Error {
  constructor() {
    super("Bạn cần đăng nhập để tiếp tục.");
    this.name = "AuthenticationError";
  }
}
