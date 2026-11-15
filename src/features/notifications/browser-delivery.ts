import { requestJson } from "@/shared/lib/http-client";
import {
  notificationListItemSchema,
  notificationSchema,
  type NotificationEvent,
  type NotificationListItem,
} from "./schemas";

type Options = {
  userId: string;
  verify: () => Promise<boolean>;
  navigate: (url: string) => void;
  read: () => void;
};
export function createBrowserDelivery(options: Options) {
  let alive = true;
  const displayed = new Set<Notification>();
  async function present(events: NotificationEvent[], allowed: () => boolean) {
    if (!(await options.verify()) || !allowed()) return;
    const item = await requestJson(
      `/api/notifications/${events.at(-1)!.id}`,
      notificationListItemSchema,
      { signal: AbortSignal.timeout(8000) },
    );
    if (!alive || !allowed()) return;
    const popup = new Notification(
      item.context?.jobName ?? "FrameRelay · gửi QC",
      {
        body: `${item.context?.annotatorName ?? "Annotator"} vừa gửi ${events.length > 1 ? `${events.length} lượt` : "phần"} cần QC.`,
        tag: `fr:${options.userId}:${item.jobId}`,
      },
    );
    if (displayed.size >= 20) {
      const oldest = displayed.values().next().value;
      oldest?.close();
      if (oldest) displayed.delete(oldest);
    }
    displayed.add(popup);
    popup.onclose = () => displayed.delete(popup);
    popup.onclick = () => {
      void open(item, events.length > 1, popup).catch(() => popup.close());
    };
  }
  async function open(
    item: NotificationListItem,
    multiple: boolean,
    popup: Notification,
  ) {
    if (!alive || !(await options.verify())) return;
    await requestJson(
      `/api/notifications/${item.id}`,
      notificationListItemSchema,
      { signal: AbortSignal.timeout(8000) },
    );
    if (!alive) return;
    await requestJson(
      `/api/notifications/${item.id}/read`,
      notificationSchema,
      { method: "POST", body: "{}", signal: AbortSignal.timeout(8000) },
    );
    if (!alive) return;
    window.focus();
    options.navigate(
      multiple
        ? `/inbox?jobId=${item.jobId}&history=1`
        : `/groups/${item.groupId}/jobs/${item.jobId}?submission=${item.payload.submissionId}`,
    );
    options.read();
    popup.close();
  }
  return {
    present,
    dispose() {
      alive = false;
      for (const popup of displayed) popup.close();
      displayed.clear();
    },
  };
}
