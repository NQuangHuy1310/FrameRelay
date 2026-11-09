"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Button } from "@/shared/components/ui/button";
import { requestJson } from "@/shared/lib/http-client";
import { createTrackSchema, type JobDetails } from "../schemas";
import { jobKeys } from "../hooks/queries";
import { TrackRangeFields } from "./track-range-fields";

export function CreateTrackForm({ job }: { job: JobDetails["job"] }) {
  const cache = useQueryClient();
  const form = useForm<
    z.input<typeof createTrackSchema>,
    unknown,
    z.output<typeof createTrackSchema>
  >({
    resolver: zodResolver(createTrackSchema),
    defaultValues: {
      trackKey: "",
      className: "",
      ranges: [{ start: job.frameStart, end: job.frameStart }],
    },
  });
  const mutation = useMutation({
    mutationFn: (values: z.output<typeof createTrackSchema>) =>
      requestJson(`/api/jobs/${job.id}/tracks`, z.object({ id: z.uuid() }), {
        method: "POST",
        body: JSON.stringify(values),
      }),
    onSuccess: async () => {
      form.reset();
      await cache.invalidateQueries({ queryKey: jobKeys.tracks(job.id) });
    },
  });
  return (
    <section className="form-panel">
      <h2>Khai báo Track</h2>
      <p className="intro">
        Chỉ nhập phạm vi tồn tại thực tế; không mặc định Track xuất hiện trên
        toàn Job.
      </p>
      <form
        className="stack-form"
        onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
        noValidate
      >
        <label htmlFor="track-key">Track ID</label>
        <input
          id="track-key"
          maxLength={80}
          {...form.register("trackKey")}
          aria-describedby="track-key-error"
        />
        <span id="track-key-error" role="alert" className="field-error">
          {form.formState.errors.trackKey?.message}
        </span>
        <label htmlFor="track-class">Class (không bắt buộc)</label>
        <input
          id="track-class"
          maxLength={100}
          {...form.register("className")}
        />
        <TrackRangeFields
          control={form.control}
          register={form.register}
          errors={form.formState.errors}
          start={job.frameStart}
        />
        {mutation.error ? (
          <p role="alert" className="field-error">
            {mutation.error.message}
          </p>
        ) : null}
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Đang lưu…" : "Lưu Track"}
        </Button>
        {mutation.isSuccess ? <p role="status">Đã lưu Track.</p> : null}
      </form>
    </section>
  );
}
