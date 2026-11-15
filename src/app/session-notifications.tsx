import { headers } from "next/headers";
import { getSession } from "@/features/auth/server/session";
import { NotificationRuntime } from "./notification-runtime";

export async function SessionNotifications() {
  const session = await getSession(await headers());
  return session ? (
    <NotificationRuntime key={session.user.id} userId={session.user.id} />
  ) : null;
}
