import { z } from "zod";
const preferenceSchema = z
  .object({ version: z.literal(1), enabled: z.boolean() })
  .strict();
export function browserNotificationsSupported() {
  return (
    typeof window !== "undefined" &&
    window.isSecureContext &&
    "Notification" in window &&
    "locks" in navigator &&
    "BroadcastChannel" in window
  );
}
export function preferenceKey(userId: string) {
  return `fr:desktop:v1:${userId}`;
}
export function readBrowserPreference(userId: string) {
  try {
    const parsed = preferenceSchema.safeParse(
      JSON.parse(localStorage.getItem(preferenceKey(userId)) ?? "null"),
    );
    return parsed.success && parsed.data.enabled;
  } catch {
    return false;
  }
}
export function writeBrowserPreference(userId: string, enabled: boolean) {
  try {
    localStorage.setItem(
      preferenceKey(userId),
      JSON.stringify({ version: 1, enabled }),
    );
    window.dispatchEvent(new Event("fr:desktop-preference"));
    return true;
  } catch {
    return false;
  }
}
