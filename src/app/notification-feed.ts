import "server-only";
import { listNotifications } from "@/features/notifications/server/service";
import { notificationPageSchema } from "@/features/notifications/schemas";
import { readNotificationContexts } from "@/features/submissions/server/notification-context-contract";

export async function getNotificationFeed(headers: Headers, input: unknown) {
  const page = await listNotifications(headers, input);
  const contexts = await readNotificationContexts(
    headers,
    page.items.map((item) => item.payload.submissionId),
  );
  return notificationPageSchema.parse({
    ...page,
    items: page.items.map((item) => {
      const context = contexts.get(item.payload.submissionId);
      return {
        ...item,
        context:
          context?.jobId === item.jobId && context.groupId === item.groupId
            ? context
            : null,
      };
    }),
  });
}
