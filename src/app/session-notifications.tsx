import { headers } from "next/headers";
import { getSession } from "@/features/auth/server/session";
import { NotificationBell } from "@/features/notifications/components/notification-bell";

export async function SessionNotifications() {
  const session = await getSession(await headers());
  return session ? <NotificationBell userId={session.user.id} /> : null;
}
