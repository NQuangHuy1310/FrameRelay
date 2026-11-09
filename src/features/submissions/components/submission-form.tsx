"use client";
import { ContentLoading } from "@/shared/components/molecules/content-loading";
import Link from "next/link";
import { useRef, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { trackPageSchema } from "@/features/jobs/schemas";
import { jobKeys } from "@/features/jobs/const/query-keys";
import { Button } from "@/shared/components/ui/button";
import { requestJson } from "@/shared/lib/http-client";
import { submissionFormSchema } from "../schemas";
import { SubmissionItemFields } from "./submission-item-fields";
import { SubmissionTrackPicker } from "./submission-track-picker";

export function SubmissionForm({ jobId }: { jobId: string }) {
  const [after, setAfter] = useState<string>();
  const request = useRef<{ body: string; key: string } | null>(null);
  const cache = useQueryClient();
  const form = useForm({
    resolver: zodResolver(submissionFormSchema),
    defaultValues: { items: [] },
  });
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  });
  const tracks = useQuery({
    queryKey: [...jobKeys.tracks(jobId), after ?? ""],
    queryFn: () =>
      requestJson(
        `/api/jobs/${jobId}/tracks${after ? `?after=${after}` : ""}`,
        trackPageSchema,
      ),
  });
  const mutation = useMutation({
    mutationFn: (values: z.infer<typeof submissionFormSchema>) => {
      const items = values.items.map(({ trackId, ranges }) => ({
        trackId,
        ranges,
      }));
      const body = JSON.stringify(items);
      if (request.current?.body !== body)
        request.current = { body, key: crypto.randomUUID() };
      return requestJson(
        `/api/jobs/${jobId}/submissions`,
        z.object({ id: z.uuid() }),
        {
          method: "POST",
          body: JSON.stringify({ items, idempotencyKey: request.current.key }),
        },
      );
    },
    onSuccess: async () => {
      request.current = null;
      form.reset();
      await cache.invalidateQueries({ queryKey: ["submissions"] });
    },
  });
  return (
    <section className="form-panel workspace-section">
      <h2>Gửi phần việc tới QC</h2>
      <p className="intro">
        Tới QC được gán cho Job. Phần đang chờ QC không được gửi trùng; tối đa
        50 Track/200 ranges mỗi lượt.
      </p>
      {tracks.isPending ? (
        <ContentLoading label="Đang tải Track để gửi…" />
      ) : null}
      {tracks.error ? (
        <div role="alert">
          <p>{tracks.error.message}</p>
          <Button variant="outline" onClick={() => tracks.refetch()}>
            Thử lại
          </Button>
        </div>
      ) : null}
      <form
        className="stack-form"
        onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
        noValidate
      >
        <fieldset disabled={mutation.isPending}>
          {tracks.data ? (
            <SubmissionTrackPicker
              tracks={tracks.data.tracks}
              selected={fields.map((field) => field.trackId)}
              next={tracks.data.next}
              after={after}
              onPage={setAfter}
              onToggle={(track, checked) =>
                checked
                  ? append({
                      trackId: track.id,
                      trackLabel: track.trackKey,
                      ranges: track.ranges,
                    })
                  : remove(
                      fields.findIndex((field) => field.trackId === track.id),
                    )
              }
            />
          ) : null}
          {fields.map((field, index) => (
            <SubmissionItemFields
              key={field.id}
              index={index}
              label={field.trackLabel}
              control={form.control}
              register={form.register}
              removeItem={() => remove(index)}
            />
          ))}
        </fieldset>
        {form.formState.errors.items ? (
          <p role="alert" className="field-error">
            Kiểm tra Track và ranges: chọn ít nhất một Track, frame nguyên/tăng
            dần và tối đa 200 ranges.
          </p>
        ) : null}
        {mutation.error ? (
          <p role="alert" className="field-error">
            {mutation.error.message}
          </p>
        ) : null}
        <Button
          type="submit"
          disabled={mutation.isPending || fields.length === 0}
        >
          {mutation.isPending ? "Đang gửi…" : "Send to QC"}
        </Button>
        {mutation.isSuccess ? (
          <div>
            <p role="status">Đã gửi phần việc tới QC.</p>
            <Link
              className="record-link"
              href={`/submissions/${mutation.data.id}`}
            >
              Mở phần vừa gửi
            </Link>
          </div>
        ) : null}
      </form>
    </section>
  );
}
