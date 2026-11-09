"use client";
import { PageHeader } from "@/shared/components/molecules/page-header";
import { PageLayout } from "@/shared/components/templates/page-layout";
import { ContentLoading } from "@/shared/components/molecules/content-loading";
import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/shared/components/ui/button";
import { requestJson } from "@/shared/lib/http-client";
import { notificationPageSchema, notificationSchema } from "../schemas";
import { notificationKeys } from "../query-keys";

export function NotificationsPage() {
  const [before, setBefore] = useState<number>();
  const cache = useQueryClient();
  const query = useQuery({
    queryKey: [...notificationKeys.all, before ?? ""],
    queryFn: () =>
      requestJson(
        `/api/notifications${before ? `?before=${before}` : ""}`,
        notificationPageSchema,
      ),
  });
  const read = useMutation({
    mutationFn: (id: string) =>
      requestJson(`/api/notifications/${id}/read`, notificationSchema, {
        method: "POST",
        body: "{}",
      }),
    onSuccess: () =>
      cache.invalidateQueries({ queryKey: notificationKeys.all }),
  });
  return (
    <PageLayout
      header={
        <PageHeader
          title="Thông báo của bạn"
          actions={
            <Button variant="outline" onClick={() => query.refetch()}>
              Tải lại thông báo
            </Button>
          }
        />
      }
    >
      <section className="form-panel">
        {query.isPending ? (
          <ContentLoading label="Đang tải thông báo…" />
        ) : null}
        {query.error || read.error ? (
          <p role="alert" className="field-error">
            {(query.error ?? read.error)?.message}
          </p>
        ) : null}
        {query.data?.items.length === 0 ? (
          <p>Chưa có thông báo trong phạm vi này.</p>
        ) : null}
        <ul className="record-list">
          {query.data?.items.map((event) => (
            <li key={event.id}>
              <Link
                className="record-link"
                href={`/submissions/${event.payload.submissionId}`}
              >
                {event.kind === "submission.ready"
                  ? "Có phần việc mới cần QC"
                  : "QC đã gửi phản hồi"}
              </Link>
              <p>
                {event.readAt ? "Đã đọc" : "Chưa đọc"} ·{" "}
                <time dateTime={event.createdAt}>
                  {new Date(event.createdAt).toLocaleString("vi-VN")}
                </time>
              </p>
              {!event.readAt ? (
                <Button
                  variant="outline"
                  disabled={read.isPending}
                  onClick={() => read.mutate(event.id)}
                >
                  Đánh dấu đã đọc
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
        <div className="role-controls">
          {before ? (
            <Button variant="outline" onClick={() => setBefore(undefined)}>
              Thông báo mới nhất
            </Button>
          ) : null}
          {query.data?.next ? (
            <Button
              variant="outline"
              onClick={() => setBefore(query.data!.next!)}
            >
              Thông báo cũ hơn
            </Button>
          ) : null}
        </div>
      </section>
    </PageLayout>
  );
}
